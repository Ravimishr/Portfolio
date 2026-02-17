/*=================================Typing Animation =====================*/
var typed =new Typed(".typing",{
    strings:[ " ", "IT/AI Teacher","Youtube Script Writer","Rapper"],
    typeSpeed:100,
    BackSpeed:15,
    loop:true
})

/* =================== Contact form -> Zapier webhook / EmailJS =================== */
(function(){
  const contactForm = document.getElementById('contact-form');
  if(!contactForm) return;

  // read config
  const zapierWebhook = contactForm.dataset.zapierWebhook;
  const emailService = contactForm.dataset.emailjsServiceId;
  const emailTemplate = contactForm.dataset.emailjsTemplateId;
  const emailUser = contactForm.dataset.emailjsUserId;

  // init EmailJS if provided
  if(emailUser && window.emailjs && typeof emailjs.init === 'function'){
    try{ emailjs.init(emailUser); console.info('EmailJS initialized with user', emailUser); }catch(e){ console.warn('EmailJS init error', e); }
  } else {
    console.info('EmailJS not initialized — check data-emailjs-user-id and that the SDK script is included before script.js');
  }

  function showStatus(msg, color){
    const statusEl = document.getElementById('contact-status');
    if(statusEl){ statusEl.style.color = color || 'var(--skin-color)'; statusEl.textContent = msg; }
  }

  contactForm.addEventListener('submit', function(e){
    e.preventDefault();
    const statusEl = document.getElementById('contact-status');

    const payload = {
      name: document.getElementById('contact-name').value.trim(),
      email: document.getElementById('contact-email').value.trim(),
      subject: document.getElementById('contact-subject').value.trim(),
      message: document.getElementById('contact-message').value.trim(),
      page: window.location.href,
      timestamp: new Date().toISOString()
    };

    // If EmailJS is configured, send via EmailJS (client-side only)
    if(emailService && emailTemplate && window.emailjs){
      showStatus('Sending via EmailJS...', 'var(--skin-color)');
      // Map fields to common EmailJS template variable names as well as original keys
      const templateParams = {
        name: payload.name,
        email: payload.email,
        subject: payload.subject,
        message: payload.message,
        page: payload.page,
        timestamp: payload.timestamp,
        // common aliases many EmailJS templates use
        user_name: payload.name,
        user_email: payload.email,
        user_subject: payload.subject,
        user_message: payload.message,
        to_email: payload.email // optional: if template uses to_email, it'll receive sender email; update if you want SMS to your email
      };

      emailjs.send(emailService, emailTemplate, templateParams)
      .then(function(resp){
        showStatus('Message sent via EmailJS — check your email or SMS as configured.', 'var(--skin-color)');
        contactForm.reset();
      }).catch(function(err){
        console.error('EmailJS error', err);
        showStatus('EmailJS send failed. Check EmailJS console and keys.', 'red');
      });
      return;
    }

    // Otherwise fallback to webhook (Zapier / Make / IFTTT)
    if(!zapierWebhook || zapierWebhook.indexOf('ADD_YOUR') !== -1){
      showStatus('Please add a Zapier or EmailJS configuration to the form.', 'orange');
      return;
    }

    showStatus('Sending to webhook...', 'var(--skin-color)');
    fetch(zapierWebhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function(res){
      if(res.ok){
        showStatus('Message sent — you should receive a text shortly.');
        contactForm.reset();
      }else{
        throw new Error('Request failed with status ' + res.status);
      }
    }).catch(function(err){
      console.error(err);
      showStatus('Failed to send. Check webhook URL and console for details.', 'red');
    });
  });

  // Test button: send a sample payload to the Zapier webhook
  const testBtn = document.getElementById('contact-test-send');
  if(testBtn){
    testBtn.addEventListener('click', function(){
      const statusEl = document.getElementById('contact-status');
      if(!zapierWebhook || zapierWebhook.indexOf('ADD_YOUR') !== -1){
        statusEl.style.color = 'orange';
        statusEl.textContent = 'Please add your Zapier webhook URL to the form (data-zapier-webhook).';
        return;
      }
      statusEl.style.color = 'var(--skin-color)';
      statusEl.textContent = 'Sending test payload...';
      fetch(zapierWebhook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ test: 'manual-test', page: window.location.href, timestamp: new Date().toISOString() })
      }).then(function(res){
        if(res.ok){
          statusEl.style.color = 'var(--skin-color)';
          statusEl.textContent = 'Test sent (HTTP ' + res.status + '). Please check the Zap trigger.';
        } else {
          throw new Error('Request failed with status ' + res.status);
        }
      }).catch(function(err){
        console.error(err);
        statusEl.style.color = 'red';
        statusEl.textContent = 'Test failed: ' + err.message;
      });
    });
  }

  // EmailJS test button
  const emailjsTestBtn = document.getElementById('contact-test-emailjs-send');
  if(emailjsTestBtn){
    emailjsTestBtn.addEventListener('click', function(){
      const statusEl = document.getElementById('contact-status');
      if(!emailService || !emailTemplate){
        statusEl.style.color = 'orange';
        statusEl.textContent = 'Please add EmailJS service & template IDs to the form (data-emailjs-...).';
        return;
      }
      if(!window.emailjs){
        statusEl.style.color = 'red';
        statusEl.textContent = 'EmailJS SDK not loaded. Check the script include.';
        return;
      }
      statusEl.style.color = 'var(--skin-color)';
      statusEl.textContent = 'Sending test via EmailJS...';
      // include common template variable names used by many templates
      const payload = {
        name: 'Test User',
        email: 'test@example.com',
        subject: 'Test from site',
        message: 'This is a test message sent from the website at ' + window.location.href,
        page: window.location.href,
        timestamp: new Date().toISOString(),
        user_name: 'Test User',
        user_email: 'test@example.com',
        user_subject: 'Test from site',
        user_message: 'This is a test message sent from the website at ' + window.location.href,
        test: 'emailjs-test'
      };
      console.info('Sending EmailJS test payload', payload);
      emailjs.send(emailService, emailTemplate, payload)
      .then(function(resp){
        console.info('EmailJS test response', resp);
        statusEl.style.color = 'var(--skin-color)';
        statusEl.textContent = 'EmailJS test sent — check EmailJS dashboard or your inbox.';
      }).catch(function(err){
        console.error('EmailJS test error', err);
        statusEl.style.color = 'red';
        // EmailJS may return err.text or err.status
        statusEl.textContent = 'EmailJS test failed. See console for details.' + (err && err.text ? (': ' + err.text) : '');
      });
    });
  }
})();