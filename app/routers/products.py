from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import SessionLocal
from app.models import PriceHistory, Product

router = APIRouter(prefix='/products')

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("/")

def get_products(db: Session = Depends(get_db)):
    products = db.query(Product).all()
    return products

@router.get("/{product_id}/history")
def get_product_history(product_id: int, db: Session = Depends(get_db)):
    product =db.query(Product).filter(Product.Id == product_id).first()

    if not product :
        return{"message" : "Product Bulunamadı"}

    history = db.query(PriceHistory).filter(
        PriceHistory.ProductId == product_id
    ).order_by(PriceHistory.QuotedAt.desc()).all()

    result =[]

    for item in history:
        result.append({
            "QuotationId" : item.QuotationId,
            "Price" : item.Price,
            "QuotedAt" : item.QuotedAt
        })

    return {
        "ProductId" : product.Id,
        "ProductName" : product.Name,
        "History" : result
    }