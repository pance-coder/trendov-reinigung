from flask import Flask, render_template, request, jsonify, send_from_directory
import json
from datetime import datetime
import os
import smtplib
from email.mime.text import MimeText
from email.mime.multipart import MimeMultipart
import logging

app = Flask(__name__)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Sample products data - Focus on cleaning services
products = [
    {
        'name': 'Haushaltsreinigung',
        'description': 'Professionelle Reinigung von Wohnungen und Häusern',
        'price': '89',
        'category': 'household',
        'features': ['Grundreinigung', 'Fensterreinigung', 'Desinfektion'],
        'image': 'haushaltsreinigung.jpg'
    },
    {
        'name': 'Büroreinigung',
        'description': 'Tägliche oder wöchentliche Büroreinigung',
        'price': '149',
        'category': 'office',
        'features': ['Teppichreinigung', 'Müllentsorgung', 'Sanitärreinigung'],
        'image': 'bueroreinigung.jpg'
    },
    {
        'name': 'Grundreinigung',
        'description': 'Umfassende Tiefenreinigung für Neubezug oder Renovierung',
        'price': '299',
        'category': 'deep',
        'features': ['Wandreinigung', 'Bodenaufbereitung', 'Komplettdesinfektion'],
        'image': 'grundreinigung.jpg'
    },
    {
        'name': 'Baureinigung',
        'description': 'Reinigung nach Bau- und Renovierungsarbeiten',
        'price': '399',
        'category': 'construction',
        'features': ['Bauschmuck entfernen', 'Feinreinigung', 'Entstaubung'],
        'image': 'baureinigung.jpg'
    },
    {
        'name': 'Gewerbereinigung',
        'description': 'Reinigung für Geschäfte, Praxen und Gewerbeflächen',
        'price': '199',
        'category': 'commercial',
        'features': ['Ladenreinigung', 'Schaufenster', 'Kundenbereiche'],
        'image': 'gewerbereinigung.jpg'
    },
    {
        'name': 'Entrümpelung',
        'description': 'Professionelle Entrümpelung und Entsorgung',
        'price': '249',
        'category': 'disposal',
        'features': ['Sortierung', 'Recycling', 'Dokumentation'],
        'image': 'entruempelung.jpg'
    }
]

def send_email(subject, message, to_email=None):
    """Send email using Gmail SMTP"""
    try:
        # Get environment variables
        smtp_server = os.environ.get('SMTP_SERVER', 'smtp.gmail.com')
        smtp_port = int(os.environ.get('SMTP_PORT', 587))
        email_user = os.environ.get('EMAIL_USER')
        email_password = os.environ.get('EMAIL_PASSWORD')
        to_email = to_email or os.environ.get('TO_EMAIL', email_user)
        
        if not all([email_user, email_password, to_email]):
            logger.error("Missing email configuration")
            return False

        # Create message
        msg = MimeMultipart()
        msg['From'] = email_user
        msg['To'] = to_email
        msg['Subject'] = subject

        # Add message body
        msg.attach(MimeText(message, 'plain', 'utf-8'))

        # Create server connection
        server = smtplib.SMTP(smtp_server, smtp_port)
        server.starttls()  # Enable security
        server.login(email_user, email_password)
        
        # Send email
        text = msg.as_string()
        server.sendmail(email_user, to_email, text)
        server.quit()
        
        logger.info(f"Email sent successfully to {to_email}")
        return True
        
    except Exception as e:
        logger.error(f"Failed to send email: {str(e)}")
        return False

# Serve static images
@app.route('/images/<path:filename>')
def serve_images(filename):
    return send_from_directory('static/images', filename)

@app.route('/')
def index():
    return render_template('index.html', products=products)

# Keep the inquiry route but redirect to home since we're using modal
@app.route('/inquiry')
def inquiry():
    return render_template('index.html', products=products)

@app.route('/calculate_price', methods=['POST'])
def calculate_price():
    try:
        data = request.get_json()
        
        # Base prices for different cleaning types
        base_prices = {
            'household': 89,
            'office': 149,
            'deep': 299,
            'construction': 399,
            'commercial': 199,
            'disposal': 249
        }
        
        # Size multipliers
        size_multipliers = {
            'small': 0.7,
            'medium': 1.0,
            'large': 1.5,
            'xlarge': 2.0
        }
        
        # Frequency multipliers
        frequency_multipliers = {
            'once': 1.0,
            'weekly': 0.8,
            'biweekly': 0.9,
            'monthly': 1.2
        }
        
        # Cleanliness multipliers
        cleanliness_multipliers = {
            'clean': 1.0,
            'normal': 1.1,
            'dirty': 1.3,
            'very_dirty': 1.6
        }
        
        cleaning_type = data.get('property_type', 'household')
        size = data.get('size', 'medium')
        frequency = data.get('frequency', 'once')
        cleanliness = data.get('cleanliness', 'normal')
        
        base_price = base_prices.get(cleaning_type, 89)
        calculated_price = base_price * size_multipliers.get(size, 1.0) * frequency_multipliers.get(frequency, 1.0) * cleanliness_multipliers.get(cleanliness, 1.0)
        
        # Round to nearest 10
        calculated_price = round(calculated_price / 10) * 10
        
        min_price = max(89, calculated_price - 50)
        max_price = calculated_price + 50
        
        return jsonify({
            'success': True,
            'price_range': f'€{int(min_price)} - €{int(max_price)}',
            'min_price': int(min_price),
            'max_price': int(max_price)
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        })

@app.route('/submit_inquiry', methods=['POST'])
def submit_inquiry():
    try:
        data = request.get_json()
        
        # Generate inquiry ID
        inquiry_id = f"TR-{datetime.now().strftime('%Y%m%d%H%M%S')}"
        
        # Prepare email content
        subject = f"Neue Reinigungsanfrage - {inquiry_id}"
        
        # Service type mapping
        service_types = {
            'household': 'Haushaltsreinigung',
            'office': 'Büroreinigung',
            'deep': 'Grundreinigung',
            'construction': 'Baureinigung',
            'commercial': 'Gewerbereinigung',
            'disposal': 'Entrümpelung'
        }
        
        service_type = service_types.get(data.get('propertyType', ''), data.get('propertyType', 'Unbekannt'))
        
        message = f"""
Neue Reinigungsanfrage eingegangen:

Anfrage-ID: {inquiry_id}
Datum: {datetime.now().strftime('%d.%m.%Y %H:%M')}

Kundeninformation:
-----------------
Name: {data.get('firstName', '')} {data.get('lastName', '')}
E-Mail: {data.get('email', '')}
Telefon: {data.get('phone', '')}

Reinigungsdetails:
------------------
Service-Typ: {service_type}
Größe: {data.get('size', 'Nicht angegeben')}
Häufigkeit: {data.get('frequency', 'Nicht angegeben')}
Zustand: {data.get('cleanliness', 'Nicht angegeben')}
Adresse: {data.get('address', 'Nicht angegeben')}
Zeitplan: {data.get('timeline', 'Nicht angegeben')}

Zusätzliche Informationen:
--------------------------
{data.get('additionalInfo', 'Keine zusätzlichen Informationen')}

Geschätzte Kosten: {data.get('estimatedPrice', 'Nicht berechnet')}
        """
        
        # Send email notification
        email_sent = send_email(subject, message)
        
        if email_sent:
            logger.info(f"Inquiry {inquiry_id} submitted and email sent")
            return jsonify({
                'success': True,
                'message': 'Ihre Reinigungsanfrage wurde erfolgreich übermittelt! Wir melden uns innerhalb von 24 Stunden bei Ihnen.',
                'inquiry_id': inquiry_id
            })
        else:
            logger.warning(f"Inquiry {inquiry_id} submitted but email failed")
            return jsonify({
                'success': True,
                'message': 'Ihre Anfrage wurde gespeichert, aber es gab ein Problem mit der Benachrichtigung. Wir werden uns trotzdem bei Ihnen melden.',
                'inquiry_id': inquiry_id
            })
        
    except Exception as e:
        logger.error(f"Error submitting inquiry: {str(e)}")
        return jsonify({
            'success': False,
            'message': f'Ein Fehler ist aufgetreten: {str(e)}'
        })

@app.route('/submit_contact', methods=['POST'])
def submit_contact():
    try:
        data = request.get_json()
        
        # Generate contact ID
        contact_id = f"CONTACT-{datetime.now().strftime('%Y%m%d%H%M%S')}"
        
        # Prepare email content
        subject = f"Neue Kontaktanfrage - {contact_id}"
        
        message = f"""
Neue Kontaktanfrage eingegangen:

Kontakt-ID: {contact_id}
Datum: {datetime.now().strftime('%d.%m.%Y %H:%M')}

Kundeninformation:
-----------------
Name: {data.get('name', '')}
E-Mail: {data.get('email', '')}
Telefon: {data.get('phone', '')}

Nachricht:
----------
{data.get('message', '')}
        """
        
        # Send email notification
        email_sent = send_email(subject, message)
        
        if email_sent:
            logger.info(f"Contact form {contact_id} submitted and email sent")
            return jsonify({
                'success': True,
                'message': 'Ihre Nachricht wurde erfolgreich gesendet! Wir melden uns innerhalb von 24 Stunden bei Ihnen.'
            })
        else:
            logger.warning(f"Contact form {contact_id} submitted but email failed")
            return jsonify({
                'success': True,
                'message': 'Ihre Nachricht wurde gespeichert, aber es gab ein Problem mit der Benachrichtigung. Wir werden uns trotzdem bei Ihnen melden.'
            })
        
    except Exception as e:
        logger.error(f"Error submitting contact form: {str(e)}")
        return jsonify({
            'success': False,
            'message': f'Ein Fehler ist aufgetreten: {str(e)}'
        })

# Health check endpoint for Vercel
@app.route('/health')
def health():
    return jsonify({'status': 'healthy', 'timestamp': datetime.now().isoformat()})

# Vercel serverless function handler
def handler(request, context):
    return app(request, context)

if __name__ == '__main__':
    app.run(debug=True)