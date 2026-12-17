"""
Script de emergencia: recrea el usuario admin en MongoDB Atlas.
Uso: python reset_admin.py
"""
import bcrypt
from pymongo import MongoClient
from datetime import datetime

MONGODB_URI = (
    "mongodb+srv://percygato24_db_user:oDea0z96GhRzPDbx"
    "@cluster0.x7ksxcj.mongodb.net/cna_database"
    "?retryWrites=true&w=majority"
)

print("Conectando a MongoDB Atlas...")
client = MongoClient(MONGODB_URI, serverSelectionTimeoutMS=15000)
db = client["cna_database"]

password = "Admin2024#"
hashed = bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()

result = db.usuarios.replace_one(
    {"usuario": "admin"},
    {
        "nombre": "Administrador CNA",
        "usuario": "admin",
        "correo": "admin@cna.edu.pe",
        "password": hashed,
        "rol": "SUPER_ADMIN",
        "estado": "ACTIVO",
        "fechaCreacion": datetime.now(),
    },
    upsert=True,
)

print(f"✅ Usuario admin recreado correctamente.")
print(f"   Usuario: admin")
print(f"   Contraseña: {password}")
client.close()
