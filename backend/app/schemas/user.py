from pydantic import BaseModel, EmailStr, Field

class UserBase(BaseModel):
    email: EmailStr

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: str = Field(alias="_id")
    is_active: bool

    class Config:
        populate_by_name = True

class Token(BaseModel):
    access_token: str
    token_type: str
