from fastapi import FastAPI
from app.routers import products
from app.routers import quotations
from app.routers import admin
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



app.include_router(products.router)
app.include_router(quotations.router)
app.include_router(admin.router)