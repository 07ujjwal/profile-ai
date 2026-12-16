
"""Profile AI contact form endpoint."""

import html
import os
import re

import resend
from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, EmailStr, Field

router = APIRouter(
    prefix="/api",
    tags=["Contact"],
)


class ContactRequest(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: EmailStr
    subject: str = Field(min_length=3, max_length=120)
    message: str = Field(min_length=10, max_length=3000)


class ContactResponse(BaseModel):
    success: bool
    message: str


@router.post(
    "/contact",
    response_model=ContactResponse,
    status_code=status.HTTP_200_OK,
)
async def send_contact_email(payload: ContactRequest):
    api_key = os.getenv("RESEND_API_KEY")
    receiver_email = os.getenv("CONTACT_RECEIVER_EMAIL")
    sender_email = os.getenv(
        "CONTACT_SENDER_EMAIL",
        "Profile AI <onboarding@resend.dev>",
    )

    if not api_key or not receiver_email:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Contact email service is not configured.",
        )

    name = payload.name.strip()
    subject = re.sub(r"[\r\n]+", " ", payload.subject).strip()
    message = payload.message.strip()
    visitor_email = str(payload.email).strip()

    if not name or not subject or not message:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please complete all required fields.",
        )

    safe_name = html.escape(name)
    safe_email = html.escape(visitor_email)
    safe_subject = html.escape(subject)
    safe_message = html.escape(message).replace("\n", "<br>")

    resend.api_key = api_key

    email_params: resend.Emails.SendParams = {
        "from": sender_email,
        "to": [receiver_email],
        "reply_to": visitor_email,
        "subject": f"Profile AI Contact: {subject}",
        "html": f"""
            <div style="font-family: Arial, sans-serif;">
                <h2>New Profile AI Contact Message</h2>
                <p><strong>Name:</strong> {safe_name}</p>
                <p><strong>Email:</strong> {safe_email}</p>
                <p><strong>Subject:</strong> {safe_subject}</p>
                <hr />
                <p><strong>Message:</strong></p>
                <p>{safe_message}</p>
            </div>
        """,
        "text": (
            f"New Profile AI Contact Message\n\n"
            f"Name: {name}\n"
            f"Email: {visitor_email}\n"
            f"Subject: {subject}\n\n"
            f"Message:\n{message}"
        ),
    }

    try:
        await resend.Emails.send_async(email_params)

    except Exception as exc:
        # Do not expose provider errors or secrets to visitors.
        print(f"Contact email delivery failed: {type(exc).__name__}")

        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=(
                "Unable to deliver your message right now. "
                "Please try again later."
            ),
        ) from exc

    return ContactResponse(
        success=True,
        message="Your message has been sent successfully.",
    )
