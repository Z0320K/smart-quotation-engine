from datetime import datetime
from fastapi import APIRouter, Depends, UploadFile, File
from sqlalchemy.orm import Session
from app.routers.products import get_db
from app.models import Product, QuotationItem, PriceHistory,Quotation
import pandas as pd
from typing import List
from pydantic import BaseModel

from app.email_service import send_email

router = APIRouter(prefix="/admin")

class PriceUpdateItem(BaseModel):
    product_id :int 
    price : float 

class UpdatePricesRequest(BaseModel):
    quotation_id : int 
    items : List[PriceUpdateItem]


@router.post("/import-excel")
def import_excel(file : UploadFile = File(...), db: Session = Depends(get_db)):
    df = pd.read_excel(file.file)
    results = []

    for _, row in df.iterrows():
        product_id = row["ProductId"]
        product = db.query(Product).filter(Product.Id == product_id).first()

        if product:
            if product.LastQuotedPrice is None :
                message = "Henüz teklif girilmemiş"
            else:
                message = "Son teklif mevcut "

            results.append ({
                "ProductId" : product.Id,
                "ProductName" : product.Name,
                "LastQuotedPrice" : product.LastQuotedPrice,
                "LastQuotationDate" : product.LastQuotationDate,
                "Message" : message
            })


        else:
            results.append({
                "ProductId" : product_id,
                "Message" : "Ürün Bulunamadı."
            })

    return results

    
@router.post("/update-prices")
def update_prices(request: UpdatePricesRequest, db: Session = Depends(get_db)):
    for item in request.items:
        quotation_item =db.query(QuotationItem).filter(
            QuotationItem.QuotationId == request.quotation_id,
            QuotationItem.ProductId == item.product_id      
        ).first()

        product =db.query(Product).filter(Product.Id == item.product_id).first()

        if quotation_item:
            quotation_item.OfferedPrice = item.price

        if product :
            product.LastQuotedPrice = item.price
            product.LastQuotationDate = datetime.utcnow()

            history = PriceHistory(
                ProductId = item.product_id,
                Price = item.price,
                QuotationId= request.quotation_id,
                QuotedAt = datetime.utcnow()

            )

            db.add(history)

    db.commit()

    return{"message": "Prices updated successfully"}


@router.post("/send-quotation")
def send_quotation(quotation_id : int, db : Session = Depends(get_db)):
    quotation= db.query(Quotation).filter(Quotation.Id == quotation_id).first()

    if not quotation :
        return{"message" : "Teklif Bulunamadı"}
    
    send_email(
        to= quotation.CustomerEmail,
        subject= "Teklif Hazır",
        body = f"Merhaba, {quotation.Id} numaralı teklifiniz hazır")
    
    return{"message" : "Mail Gönderildi"}