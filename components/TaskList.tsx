import React, { useState } from 'react';
import { Task } from '../types';
import { IconClipboardList, IconGripVertical } from './Icons';

interface TaskListProps {
  title: string;
  tasks: Task[];
  onAddTask: (text: string) => void;
  onToggleTask: (taskId: string) => void;
  onReorderTasks: (reorderedTasks: Task[]) => void;
}

// FIX: Changed to a named export to resolve module resolution error.
export const TaskList: React.FC<TaskListProps> = ({ title, tasks, onAddTask, onToggleTask, onReorderTasks }) => {
  const [newTaskText, setNewTaskText] = useState('');
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverTaskId, setDragOverTaskId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTaskText.trim()) {
      onAddTask(newTaskText.trim());
      setNewTaskText('');
    }
  };

  const handleDragStart = (e: React.DragEvent<HTMLLIElement>, taskId: string) => {
    setDraggedTaskId(taskId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent<HTMLLIElement>, targetTaskId: string) => {
    e.preventDefault();
    if (draggedTaskId !== targetTaskId) {
        setDragOverTaskId(targetTaskId);
    }
  };

  const handleDragLeave = () => {
    setDragOverTaskId(null);
  };

  const handleDrop = (targetTaskId: string) => {
    if (!draggedTaskId || draggedTaskId === targetTaskId) {
      setDraggedTaskId(null);
      setDragOverTaskId(null);
      return;
    }

    const draggedIndex = tasks.findIndex(task => task.id === draggedTaskId);
    const targetIndex = tasks.findIndex(task => task.id === targetTaskId);

    if (draggedIndex === -1 || targetIndex === -1) return;

    const newTasks = [...tasks];
    const [draggedItem] = newTasks.splice(draggedIndex, 1);
    newTasks.splice(targetIndex, 0, draggedItem);

    onReorderTasks(newTasks);
    setDraggedTaskId(null);
    setDragOverTaskId(null);
  };
  
  const handleDragEnd = () => {
    setDraggedTaskId(null);
    setDragOverTaskId(null);
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 h-full flex flex-col">
      <div className="flex items-center p-4 border-b border-slate-200 dark:border-slate-800">
        <IconClipboardList className="w-6 h-6 mr-3 text-primary-600 dark:text-primary-400" />
        <h2 className="text-lg font-bold text-slate-800 dark:text-white">{title}</h2>
      </div>
      <ul className="p-4 space-y-2 flex-1 overflow-y-auto">
        {tasks.map((task) => (
          <li
            key={task.id}
            draggable
            onDragStart={(e) => handleDragStart(e, task.id)}
            onDragOver={(e) => handleDragOver(e, task.id)}
            onDragLeave={handleDragLeave}
            onDrop={() => handleDrop(task.id)}
            onDragEnd={handleDragEnd}
            className={`flex items-center p-2 rounded-md transition-all duration-200 cursor-grab ${task.isCompleted ? 'bg-slate-100 dark:bg-slate-800' : 'bg-slate-50 dark:bg-slate-800/50'} ${draggedTaskId === task.id ? 'opacity-50' : ''} ${dragOverTaskId === task.id ? 'border-2 border-primary-500' : ''}`}
          >
            <IconGripVertical className="w-5 h-5 text-slate-400 mr-2 flex-shrink-0" />
            <input
              type="checkbox"
              checked={task.isCompleted}
              onChange={() => onToggleTask(task.id)}
              className="w-4 h-4 text-primary-600 bg-slate-100 border-slate-300 rounded focus:ring-primary-500 dark:focus:ring-primary-600 dark:ring-offset-slate-800 focus:ring-2 dark:bg-slate-700 dark:border-slate-600"
            />
            <span className={`ml-3 text-sm flex-1 ${task.isCompleted ? 'line-through text-slate-500' : 'text-slate-800 dark:text-slate-200'}`}>{task.text}</span>
          </li>
        ))}
      </ul>
      <form onSubmit={handleSubmit} className="p-4 border-t border-slate-200 dark:border-slate-800">
        <input
          type="text"
          value={newTaskText}
          onChange={(e) => setNewTaskText(e.target.value)}
          placeholder="নতুন কাজ যোগ করুন..."
          className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      </form>
    </div>
  );
};