# app/services/db.py
from pymongo import MongoClient
from pymongo.server_api import ServerApi
from app.config import settings

client = MongoClient(settings.mongodb_uri, server_api=ServerApi("1"))
db = client[settings.mongodb_db]
embeddings_collection = db[settings.mongodb_collection]
