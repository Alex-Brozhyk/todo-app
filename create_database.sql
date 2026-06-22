-- =========================================================
-- ToDo App Database
-- MySQL script: creates database, tables, FKs and indexes
-- =========================================================

CREATE DATABASE IF NOT EXISTS todo_app
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE todo_app;

-- ---------------------------------------------------------
-- Users
-- ---------------------------------------------------------
CREATE TABLE Users (
    Id           INT AUTO_INCREMENT PRIMARY KEY,
    Login        VARCHAR(100) NOT NULL,
    PasswordHash VARCHAR(255) NOT NULL,
    CONSTRAINT UQ_Users_Login UNIQUE (Login)
) ENGINE = InnoDB;

-- ---------------------------------------------------------
-- Categories
-- ---------------------------------------------------------
CREATE TABLE Categories (
    Id     INT AUTO_INCREMENT PRIMARY KEY,
    Name   VARCHAR(100) NOT NULL,
    Color  VARCHAR(7)  NOT NULL,
    UserId INT NOT NULL,
    CONSTRAINT FK_Categories_Users
        FOREIGN KEY (UserId) REFERENCES Users(Id)
        ON DELETE CASCADE
) ENGINE = InnoDB;

-- ---------------------------------------------------------
-- Tasks
-- ---------------------------------------------------------
CREATE TABLE Tasks (
    Id          INT AUTO_INCREMENT PRIMARY KEY,
    Title       VARCHAR(255) NOT NULL,
    Description TEXT NULL,
    IsDone      BOOLEAN NOT NULL DEFAULT FALSE,
    IsFavorite  BOOLEAN NOT NULL DEFAULT FALSE,
    DueDate     DATETIME NULL,
    UserId      INT NOT NULL,
    CONSTRAINT FK_Tasks_Users
        FOREIGN KEY (UserId) REFERENCES Users(Id)
        ON DELETE CASCADE
) ENGINE = InnoDB;

-- ---------------------------------------------------------
-- TaskCategories (many-to-many join table)
-- ---------------------------------------------------------
CREATE TABLE TaskCategories (
    TaskId     INT NOT NULL,
    CategoryId INT NOT NULL,
    PRIMARY KEY (TaskId, CategoryId),
    CONSTRAINT FK_TaskCategories_Tasks
        FOREIGN KEY (TaskId) REFERENCES Tasks(Id)
        ON DELETE CASCADE,
    CONSTRAINT FK_TaskCategories_Categories
        FOREIGN KEY (CategoryId) REFERENCES Categories(Id)
        ON DELETE CASCADE
) ENGINE = InnoDB;

-- ---------------------------------------------------------
-- Performance indexes
-- ---------------------------------------------------------
CREATE INDEX IX_Tasks_UserId ON Tasks (UserId);
CREATE INDEX IX_Tasks_UserId_Title ON Tasks (UserId, Title);
