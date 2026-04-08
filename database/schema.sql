-- ============================================
-- Banana IQ Challenge - Database Schema
-- Run this in phpMyAdmin or MySQL CLI
-- ============================================

-- Create and select the database
CREATE DATABASE IF NOT EXISTS banana_game;
USE banana_game;

-- ============================================
-- Table: users
-- Stores player accounts
-- ============================================
CREATE TABLE IF NOT EXISTS users (
    id       INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50)  NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL
);

-- ============================================
-- Table: scores
-- Stores each game result linked to a user
-- ============================================
CREATE TABLE IF NOT EXISTS scores (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    user_id    INT NOT NULL,
    score      INT NOT NULL,
    time_taken INT NOT NULL,          -- total seconds used across all questions
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_user
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE
);
