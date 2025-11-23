# requirements.txt - All Python Dependencies
"""
Install with: pip install -r requirements.txt
"""

# FastAPI & Web Server
fastapi==0.104.1
uvicorn[standard]==0.24.0
python-multipart==0.0.6

# Slack Integration
slack-sdk==3.23.0

# Vector Database & Embeddings
chromadb==0.4.18
sentence-transformers==2.2.2

# NLP & AI
transformers==4.35.2
torch==2.1.1

# Data Processing
pydantic==2.5.0
python-dotenv==1.0.0

# Utilities
requests==2.31.0
aiohttp==3.9.0

# ===================================
# .env.example - Environment Variables Template
# Copy this to .env and fill in your values
# ===================================

# Slack Configuration
SLACK_BOT_TOKEN=xoxb-your-slack-bot-token-here
SLACK_SIGNING_SECRET=your-slack-signing-secret-here

# API Configuration
API_HOST=0.0.0.0
API_PORT=8000

# Knowledge Base
KB_DIRECTORY=./knowledge_base
CHROMA_PERSIST_DIR=./chroma_db

# Logging
LOG_DIRECTORY=./logs
LOG_RETENTION_DAYS=90

# CORS (for frontend)
CORS_ORIGINS=http://localhost:3000,http://localhost:5173

# ===================================
# config.py - Configuration Management
# ===================================

import os
from pydantic_settings import BaseSettings
from typing import List

class Settings(BaseSettings):
    """Application settings loaded from environment variables"""
    
    # API Settings
    api_host: str = "0.0.0.0"
    api_port: int = 8000
    api_title: str = "CyberSec Awareness Bot"
    api_version: str = "1.0.0"
    
    # Slack Settings
    slack_bot_token: str = ""
    slack_signing_secret: str = ""
    
    # Knowledge Base Settings
    kb_directory: str = "./knowledge_base"
    chroma_persist_dir: str = "./chroma_db"
    chroma_collection_name: str = "cybersec_kb"
    
    # RAG Settings
    embedding_model: str = "all-MiniLM-L6-v2"
    retrieval_top_k: int = 3
    min_confidence_threshold: float = 0.5
    
    # Logging Settings
    log_directory: str = "./logs"
    log_retention_days: int = 90
    minimal_logging: bool = True  # GDPR compliance
    
    # CORS Settings
    cors_origins: List[str] = ["http://localhost:3000", "http://localhost:5173"]
    
    # Metrics Settings
    accuracy_target: float = 90.0
    response_time_target: float = 3.0
    
    class Config:
        env_file = ".env"
        case_sensitive = False

# Global settings instance
settings = Settings()

# ===================================
# .gitignore - Files to exclude from Git
# ===================================

# Python
__pycache__/
*.py[cod]
*$py.class
*.so
.Python
env/
venv/
ENV/
build/
develop-eggs/
dist/
downloads/
eggs/
.eggs/
lib/
lib64/
parts/
sdist/
var/
wheels/
*.egg-info/
.installed.cfg
*.egg

# Environment
.env
.env.local

# Databases
*.db
*.sqlite
*.sqlite3
chroma_db/
*.duckdb

# Logs
logs/
*.log

# IDE
.vscode/
.idea/
*.swp
*.swo
*~

# OS
.DS_Store
Thumbs.db

# Temp
tmp/
temp/

# ===================================
# Directory Structure Setup Script
# ===================================

import os

def setup_directories():
    """Create necessary directories for the application"""
    
    directories = [
        "knowledge_base",
        "chroma_db",
        "logs",
        "tests",
        "dashboard/templates",
        "dashboard/static"
    ]
    
    for directory in directories:
        os.makedirs(directory, exist_ok=True)
        print(f"✓ Created directory: {directory}")
    
    # Create __init__.py files
    init_files = [
        "app/__init__.py",
        "tests/__init__.py",
        "dashboard/__init__.py"
    ]
    
    for init_file in init_files:
        os.makedirs(os.path.dirname(init_file), exist_ok=True)
        with open(init_file, 'w') as f:
            f.write('"""Package initialization"""')
        print(f"✓ Created file: {init_file}")
    
    # Create .env.example if it doesn't exist
    if not os.path.exists('.env.example'):
        with open('.env.example', 'w') as f:
            f.write("""# Slack Configuration
SLACK_BOT_TOKEN=xoxb-your-slack-bot-token-here
SLACK_SIGNING_SECRET=your-slack-signing-secret-here

# API Configuration
API_HOST=0.0.0.0
API_PORT=8000

# Knowledge Base
KB_DIRECTORY=./knowledge_base
CHROMA_PERSIST_DIR=./chroma_db
""")
        print("✓ Created .env.example")
    
    print("\n✅ Directory structure setup complete!")

if __name__ == "__main__":
    setup_directories()
