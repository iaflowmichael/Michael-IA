// Netlify Function for Lead Notification
// This function sends email notifications when a new lead is captured

const nodemailer = require('nodemailer');

exports.handler = async (event, context) => {
  // Only allow POST requests
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed' })
    };
  }

  try {
    // Parse the form data
    const formData = new URLSearchParams(event.body);
    const leadData = {
      prenom: formData.get('prenom'),
      email: formData.get('email'),
      telephone: formData.get('telephone'),
      profile: formData.get('profile'),
      objectif: formData.get('objectif'),
      timestamp: formData.get('timestamp') || new Date().toISOString(),
      source: 'Landing Page IAflow'
    };

    // Validate required fields
    if (!leadData.prenom || !leadData.email || !leadData.telephone) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing required fields' })
      };
    }

    // Configure email transporter using environment variables
    const transporter = nodemailer.createTransporter({
      service: 'gmail',
      auth: {
        user: process.env.GMAIL_USER || 'iaflow.michael@gmail.com',
        pass: process.env.GMAIL_APP_PASSWORD // App-specific password
      }
    });

    // Prepare email content
    const profileText = leadData.profile === 'entrepreneur' ? 'Entrepreneur' : 'Rêveur / Apprenant';
    
    const emailContent = `
    Nouveau Lead IAflow 🚀
    
    📊 INFORMATIONS DU PROSPECT
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    
    👤 Prénom: ${leadData.prenom}
    📧 Email: ${leadData.email}
    📱 Téléphone: ${leadData.telephone}
    🎯 Profil: ${profileText}
    💭 Objectif/Défi: ${leadData.objectif}
    
    📅 Date: ${new Date(leadData.timestamp).toLocaleString('fr-FR')}
    🌐 Source: ${leadData.source}
    
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    
    🎯 ACTIONS RECOMMANDÉES:
    
    ${leadData.profile === 'entrepreneur' 
      ? `• Contacter rapidement pour un audit gratuit
    • Proposer une consultation stratégie IA
    • Partager des cas d'usage concrets d'automatisation`
      : `• Accueillir dans la communauté
    • Partager les ressources d'apprentissage
    • Proposer un accompagnement personnalisé`}
    
    📱 Lien WhatsApp direct: https://wa.me/225${leadData.telephone.replace(/[^0-9]/g, '')}
    
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    
    Envoyé automatiquement depuis la Landing Page IAflow
    `;

    // Send email notification
    const mailOptions = {
      from: process.env.GMAIL_USER || 'iaflow.michael@gmail.com',
      to: 'iaflow.michael@gmail.com',
      subject: `🚀 Nouveau Lead IAflow - ${leadData.prenom} (${profileText})`,
      text: emailContent,
      html: emailContent.replace(/\n/g, '<br>').replace(/━/g, '─')
    };

    await transporter.sendMail(mailOptions);

    // Track Facebook Pixel server-side (optional)
    if (process.env.FACEBOOK_PIXEL_ACCESS_TOKEN) {
      try {
        const pixelData = {
          data: [{
            event_name: 'Lead',
            event_time: Math.floor(Date.now() / 1000),
            user_data: {
              em: [leadData.email], // Email will be hashed by Facebook
              ph: [leadData.telephone] // Phone will be hashed by Facebook
            },
            custom_data: {
              content_name: 'IAflow Community Join',
              content_category: 'Lead Generation',
              value: 1,
              currency: 'EUR'
            }
          }]
        };

        // Send to Facebook Conversions API (server-side tracking)
        const response = await fetch(`https://graph.facebook.com/v18.0/25285499867719685/events`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            ...pixelData,
            access_token: process.env.FACEBOOK_PIXEL_ACCESS_TOKEN
          })
        });
      } catch (pixelError) {
        console.log('Facebook Pixel server-side tracking failed:', pixelError);
        // Don't fail the entire function if pixel tracking fails
      }
    }

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      },
      body: JSON.stringify({ 
        success: true, 
        message: 'Lead captured successfully',
        leadId: `lead_${Date.now()}`
      })
    };

  } catch (error) {
    console.error('Error processing lead:', error);
    
    return {
      statusCode: 500,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      },
      body: JSON.stringify({ 
        error: 'Internal server error',
        message: 'Failed to process lead submission'
      })
    };
  }
};
