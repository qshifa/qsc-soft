CREATE TABLE IF NOT EXISTS educational_articles (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    category VARCHAR(255),
    author_id INT,
    published_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_educational_articles_title ON educational_articles (title);
CREATE INDEX IF NOT EXISTS idx_educational_articles_category ON educational_articles (category);
CREATE INDEX IF NOT EXISTS idx_educational_articles_published_date ON educational_articles (published_date);
