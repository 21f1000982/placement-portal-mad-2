from functools import wraps
from flask import jsonify
from flask_login import current_user, login_required
from app.extensions import mail
from flask_mail import Message

def role_required(*roles):
    def decorator(f):
        @wraps(f)
        @login_required
        def decorated(*args, **kwargs):
            if current_user.role not in roles:
                return jsonify({'error': 'Forbidden'}), 403
            if not current_user.is_active or current_user.is_blacklisted:  # ← add this
                return jsonify({'error': 'Account is suspended'}), 403
            return f(*args, **kwargs)
        return decorated
    return decorator

def send_email(subject, emails, body):
    for email in emails:
        msg = Message(
            subject = subject,
            body = body,
            recipients = [email],
        )
        mail.send(msg)
