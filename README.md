# SkinSense – Skin Disease Detection (MERN + Flask)

Flow: **Login → Upload image → Condition + risk → Care products with Buy buttons → (if risk is medium/high) doctor advice + nearby hospitals map**

```
skinsense/
├── frontend/     React + Vite   (http://localhost:5173)
├── backend/      Node + Express + MongoDB   (http://localhost:5000)
└── ml-service/   Python + Flask + Keras     (http://localhost:8000)
```

## 1. Requirements
Node.js 18+, Python 3.10 or 3.11, and a free MongoDB Atlas cluster.

## 2. MongoDB Atlas
1. Create a free cluster at mongodb.com/atlas.
2. Database Access: add a user and password.
3. Network Access: add IP `0.0.0.0/0` (for testing).
4. Connect → Drivers → copy the connection string.

## 3. Run (3 terminals in VS Code)

**Terminal 1 – ML service**
```
cd ml-service
python -m venv venv
venv\Scripts\activate          (Windows)   |   source venv/bin/activate  (Mac/Linux)
pip install -r requirements.txt
python app.py
```
With no trained model it runs in **DEMO mode** (placeholder predictions) so you can test the whole app.

**Terminal 2 – Backend**
```
cd backend
copy .env.example .env         (Mac/Linux: cp .env.example .env)
```
Open `.env`, paste your `MONGO_URI` and set a long random `JWT_SECRET`, then:
```
npm install
npm run dev
```

**Terminal 3 – Frontend**
```
cd frontend
npm install
npm run dev
```
Open http://localhost:5173

## 4. Train the real model
1. Put images in `ml-service/dataset/<ClassName>/` (folders: Acne, Eczema, "Fungal Infection", Melanoma, Psoriasis, Rosacea, Vitiligo). Kaggle skin-disease datasets and HAM10000 (melanoma) work well. Aim for 300+ images per class.
2. `cd ml-service && python train.py` (saves `model/skin_model.keras`).
3. Restart `python app.py`. The "Demo mode" banner disappears.
To add or rename classes, edit `ml-service/class_names.json` AND `backend/data/conditions.js`.

## 5. How the features work
- **Login:** JWT auth, passwords hashed with bcrypt.
- **Risk:** set per condition in `backend/data/conditions.js` (`baseRisk`), raised to medium when model confidence is under 50%. Melanoma is always high.
- **High risk:** big red "see a doctor" message, no self-treatment products shown, hospital map opens automatically.
- **Hospitals:** OpenStreetMap + Leaflet, free, no API key. Buttons also open Google Maps (hospitals / dermatologists / directions).
- **Buy buttons:** open Amazon.in, Flipkart and Meesho search pages for the product (opens their mobile apps if installed). Edit products in `conditions.js`.

## 6. Important
This app gives general information and is not a medical diagnosis. Say this clearly when you demo it.
