from sqlalchemy import Column, DateTime, Integer, Numeric, String, ForeignKey
from app.database import Base
from datetime import datetime


class Product(Base):
    __tablename__ = "Products"
    Id = Column(Integer, primary_key = True)
    Name = Column(String)
    Category = Column(String)
    LastQuotedPrice = Column(Numeric, nullable=True)
    LastQuotationDate = Column(DateTime, nullable=True)


class Quotation(Base):
    __tablename__ = "Quotations"
    Id = Column(Integer, primary_key=True)
    CustomerEmail = Column(String)
    Status = Column(String)
    CreatedAt = Column(DateTime, default = datetime.utcnow)

class QuotationItem(Base):
    __tablename__ = "QuotationItems"
    Id = Column(Integer, primary_key=True)
    QuotationId = Column(Integer, ForeignKey("Quotations.Id"))
    ProductId = Column (Integer, ForeignKey("Products.Id"))
    OfferedPrice = Column(Numeric, nullable=True)


class PriceHistory(Base):
    __tablename__ = "PriceHistory"
    Id = Column(Integer, primary_key=True)
    ProductId = Column(Integer, ForeignKey("Products.Id"))
    Price = Column(Numeric, nullable=False)
    QuotationId =Column(Integer, ForeignKey("Quotations.Id"))
    QuotedAt = Column(DateTime, nullable=False)
