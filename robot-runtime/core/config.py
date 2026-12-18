# Configurations And Flags That Can Be Changed Any Time To Be Shared In All The Project, No Logic Just Variables
# Add What You Use Only And Tell The Team Why

# عشان الباك اند
BACKEND_URL = "http://localhost:5019"
# ده عنوان ال Hub اللي هتتوصلوا عليه
HUB_URL = f"{BACKEND_URL}/classroom-hub"
# كل فصل لي ID خاص بيه لما نيجي نبيع روبوت ونركبه للمدرسة
CLASSROOM_ID = "01a26641-2e3e-7add-991f-db46091e4451"
# Shared Folder Place
STORAGE_BASE_PATH = "/home/ashawki/edubot-storage"