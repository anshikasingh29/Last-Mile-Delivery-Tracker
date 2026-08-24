import smtplib
from email.message import EmailMessage
from .config import settings

def send_email(to: str, subject: str, body: str):
    if not (settings.smtp_host and settings.smtp_from):
        print(f"[EMAIL DEMO] to={to} subject={subject} body={body}")
        return False
    msg = EmailMessage(); msg["From"] = settings.smtp_from; msg["To"] = to; msg["Subject"] = subject; msg.set_content(body)
    with smtplib.SMTP(settings.smtp_host, settings.smtp_port) as server:
        server.starttls()
        if settings.smtp_username: server.login(settings.smtp_username, settings.smtp_password)
        server.send_message(msg)
    return True

def send_sms(phone: str, body: str):
    if not (settings.twilio_account_sid and settings.twilio_auth_token and settings.twilio_from_number and phone):
        print(f"[SMS DEMO] to={phone} body={body}")
        return False
    import httpx
    url = f"https://api.twilio.com/2010-04-01/Accounts/{settings.twilio_account_sid}/Messages.json"
    r = httpx.post(url, data={"From": settings.twilio_from_number, "To": phone, "Body": body}, auth=(settings.twilio_account_sid, settings.twilio_auth_token), timeout=15)
    r.raise_for_status(); return True

def notify_status(order, customer):
    body = f"Order {order.tracking_code} is now {order.status.replace('_',' ')}."
    if order.status == "FAILED": body += f" Reason: {order.failure_reason or 'Delivery failed'}."
    send_email(customer.email, f"Delivery update: {order.tracking_code}", body)
    if customer.phone: send_sms(customer.phone, body)
