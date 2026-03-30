# Smart Quotation & Pricing Engine

Donanım ürünleri için teklif yönetim sistemi. Kullanıcılar ürün seçip teklif oluşturabilir, admin fiyatları güncelleyip müşteriye mail gönderebilir.

---

## Teknolojiler

- **Backend:** FastAPI, SQLAlchemy
- **Frontend:** Next.js, Tailwind CSS
- **Veritabanı:** SQL Server
- **Diğer:** pandas, openpyxl, smtplib

---

## Kurulum

### Gereksinimler

- Python 3.11+
- Node.js 18+
- SQL Server

### Backend
```bash
# Projeyi klonla
git clone https://github.com/kullaniciadi/smart-quotation-engine.git
cd smart-quotation-engine

# Virtual environment oluştur
python -m venv venv
venv\Scripts\activate  # Windows

# Bağımlılıkları kur
pip install -r requirements.txt
```

### Ortam Değişkenleri

Ana klasörde `.env` dosyası oluştur:
```
EMAIL_ADDRESS=senin@gmail.com
EMAIL_PASSWORD=gmail_app_password
```

> Gmail App Password almak için: Google Hesabı → Güvenlik → 2 Adımlı Doğrulama → Uygulama Şifreleri

### Veritabanı

`app/database.py` dosyasında bağlantı bilgilerini güncelle.

### Backend'i Başlat
```bash
uvicorn app.main:app --reload
```

API: http://127.0.0.1:8000  
Swagger: http://127.0.0.1:8000/docs

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Uygulama: http://localhost:3000

---

## Kullanım

### Kullanıcı Akışı

1. `localhost:3000` adresini aç
2. Mail adresini gir
3. Ürünleri seç
4. "Teklif Oluştur" butonuna bas
5. Sistem Excel dosyası oluşturur

### Admin Akışı

1. `localhost:3000/admin` adresini aç
2. Oluşturulan Excel dosyasını yükle
3. Ürünlerin son fiyat bilgilerini gör
4. Quotation ID gir ve fiyatları düzenle
5. "Fiyatları Güncelle" → "Teklif İlet" butonuna bas
6. Müşteriye otomatik mail gönderilir

---

## API Endpoints

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| GET | /products/ | Tüm ürünleri listeler |
| GET | /products/{id}/history | Ürün fiyat geçmişi |
| GET | /quotations/ | Tüm teklifleri listeler |
| POST | /quotations/ | Yeni teklif oluşturur |
| POST | /admin/import-excel | Excel dosyası yükler |
| POST | /admin/update-prices | Fiyatları günceller |
| POST | /admin/send-quotation | Müşteriye mail gönderir |



---

## English

# Smart Quotation & Pricing Engine

A quotation management system for hardware products. Users can select products and create quotations, while admins can update prices and send emails to customers.

---

## Technologies

- **Backend:** FastAPI, SQLAlchemy
- **Frontend:** Next.js, Tailwind CSS
- **Database:** SQL Server
- **Other:** pandas, openpyxl, smtplib

---

## Setup

### Requirements

- Python 3.11+
- Node.js 18+
- SQL Server

### Backend
```bash
git clone https://github.com/username/smart-quotation-engine.git
cd smart-quotation-engine

python -m venv venv
venv\Scripts\activate  # Windows

pip install -r requirements.txt
```

### Environment Variables

Create a `.env` file in the root directory:
```
EMAIL_ADDRESS=your@gmail.com
EMAIL_PASSWORD=gmail_app_password
```

### Database

Update the connection string in `app/database.py`.

### Run Backend
```bash
uvicorn app.main:app --reload
```

API: http://127.0.0.1:8000  
Swagger: http://127.0.0.1:8000/docs

### Frontend
```bash
cd frontend
npm install
npm run dev
```

App: http://localhost:3000

---

## Usage

### User Flow

1. Open `localhost:3000`
2. Enter your email address
3. Select products
4. Click "Teklif Oluştur"
5. System generates an Excel file

### Admin Flow

1. Open `localhost:3000/admin`
2. Upload the generated Excel file
3. View last quoted prices for each product
4. Enter Quotation ID and update prices
5. Click "Fiyatları Güncelle" → "Teklif İlet"
6. Customer receives an automatic email

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /products/ | List all products |
| GET | /products/{id}/history | Product price history |
| GET | /quotations/ | List all quotations |
| POST | /quotations/ | Create new quotation |
| POST | /admin/import-excel | Upload Excel file |
| POST | /admin/update-prices | Update prices |
| POST | /admin/send-quotation | Send email to customer | bu nasıl read me için