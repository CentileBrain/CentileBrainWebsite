// Keep the existing EmailJS multipart contract, with a bounded network wait.
export default function sendContactForm(service, template, form, publicKey) {
    return new Promise((resolve, reject) => {
        const data = new FormData(form);
        data.append('lib_version', '3.2.0');
        data.append('service_id', service);
        data.append('template_id', template);
        data.append('user_id', publicKey);
        const request = new XMLHttpRequest();
        const finish = (error, response) => {
            request.onload =
                request.onerror =
                request.ontimeout =
                request.onabort =
                    null;
            if (error) reject(error);
            else resolve(response);
        };
        const uncertain = () => {
            const error = new Error('Delivery could not be confirmed');
            error.deliveryUnconfirmed = true;
            finish(error);
        };
        request.open(
            'POST',
            'https://api.emailjs.com/api/v1.0/email/send-form',
            true
        );
        request.timeout = 30000;
        request.onload = () => {
            const response = { status: request.status, text: request.responseText };
            if (response.status === 200 || response.text === 'OK')
                finish(null, response);
            else finish(new Error('Email delivery failed'));
        };
        request.onerror = () => finish(new Error('Email delivery failed'));
        request.ontimeout = request.onabort = uncertain;
        request.send(data);
    });
}
