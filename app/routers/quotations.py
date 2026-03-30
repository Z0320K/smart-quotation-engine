from datetime import datetime
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import List
from sqlalchemy.orm import Session
from app.models import Quotation, QuotationItem, Product
from app.routers.products import get_db
import pandas as pd

router = APIRouter(prefix="/quotations")

class QuotationRequest(BaseModel):
    email: str
    product_ids: List[int]



@router.get("/")
def get_quotation(db: Session = Depends(get_db)):
    quotations = db.query(Quotation).all()
    return quotations

@router.post("/")
def create_quotation(request: QuotationRequest, db: Session = Depends(get_db)):
    quotation = Quotation(
        CustomerEmail=request.email,
        Status="Pending",
        CreatedAt=datetime.utcnow()
    )

    db.add(quotation)
    db.commit()
    db.refresh(quotation)

    for product_id in request.product_ids:
        item = QuotationItem(
            QuotationId=quotation.Id,
            ProductId=product_id
        )
        db.add(item)

    db.commit()

    data = []
    for product_id in request.product_ids:
        product = db.query(Product).filter(Product.Id == product_id).first()

        if product:
            data.append({
                "QuotationId": quotation.Id,
                "ProductId": product.Id,
                "ProductName": product.Name
            })

    df = pd.DataFrame(data)
    file_name = f"quotation_{quotation.Id}.xlsx"
    df.to_excel(file_name, index=False)

    return {"message": "Quotation created", "file_name": file_name}