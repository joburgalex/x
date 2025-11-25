(function() {
    // 1. "Take over" the page: Clear existing content and set up the UI
    document.body.innerHTML = '';
    document.body.style.fontFamily = 'sans-serif';
    document.body.style.padding = '2rem';
    document.body.style.backgroundColor = '#f0f0f0';

    // Create Container
    const container = document.createElement('div');
    container.style.maxWidth = '600px';
    container.style.margin = '0 auto';
    container.style.backgroundColor = 'white';
    container.style.padding = '2rem';
    container.style.borderRadius = '8px';
    container.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';

    // Create Header
    const title = document.createElement('h1');
    title.textContent = 'Hello World';
    title.style.textAlign = 'center';

    // Create Input Form Container
    const formGroup = document.createElement('div');
    formGroup.style.display = 'flex';
    formGroup.style.gap = '10px';
    formGroup.style.marginBottom = '20px';

    // Create Input Field
    const inputField = document.createElement('input');
    inputField.type = 'text';
    inputField.placeholder = 'Enter data here...';
    inputField.style.flex = '1';
    inputField.style.padding = '10px';
    inputField.style.fontSize = '16px';

    // Create Button
    const submitBtn = document.createElement('button');
    submitBtn.textContent = 'Generate';
    submitBtn.style.padding = '10px 20px';
    submitBtn.style.cursor = 'pointer';
    submitBtn.style.backgroundColor = '#007bff';
    submitBtn.style.color = 'white';
    submitBtn.style.border = 'none';
    submitBtn.style.borderRadius = '4px';
    submitBtn.style.fontSize = '16px';

    // Create Output Area
    const outputArea = document.createElement('pre');
    outputArea.style.backgroundColor = '#2d2d2d';
    outputArea.style.color = '#fff';
    outputArea.style.padding = '15px';
    outputArea.style.borderRadius = '4px';
    outputArea.style.whiteSpace = 'pre-wrap';
    outputArea.style.minHeight = '100px';
    outputArea.textContent = 'Waiting for input...';

    // Append elements
    formGroup.appendChild(inputField);
    formGroup.appendChild(submitBtn);
    container.appendChild(title);
    container.appendChild(formGroup);
    container.appendChild(outputArea);
    document.body.appendChild(container);

    // 2. Handle the API Request
    submitBtn.addEventListener('click', async () => {
        const inputValue = inputField.value.trim();
        if (!inputValue) {
            alert('Please enter a value');
            return;
        }

        outputArea.textContent = 'Processing request...';
        submitBtn.disabled = true;

        // WARNING: Do not expose your actual API key here in production.
        const API_KEY = 'YOUR_ACTUAL_API_KEY_HERE'; 
        
        // Note: The model name provided in your prompt (gemini-3-pro-preview) 
        // may not be valid. Ensure you use a valid model name (e.g., gemini-1.5-pro).
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:streamGenerateContent?key=${API_KEY}`;

        const payload = {
            contents: [{
                role: "user",
                parts: [{
                    // Incorporating the input into the specific text structure
                    text: `whats mlrt.link/${inputValue}`
                }]
            }],
            generationConfig: {
                // Note: thinkingConfig is a specific feature that may strictly require
                // models that support reasoning/thinking traces.
                thinkingConfig: {
                    thinkingLevel: "HIGH"
                }
            },
            tools: [{
                // Note: urlContext implies grounding features
                urlContext: {} 
            }]
        };

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(`Error ${response.status}: ${JSON.stringify(errorData, null, 2)}`);
            }

            // Since the endpoint is :streamGenerateContent, the response is a stream.
            // Here we read the stream chunks.
            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            outputArea.textContent = ''; // Clear loading text

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value, { stream: true });
                
                // The stream returns raw JSON objects. In a full app, you would
                // parse these incrementally. For this demo, we append the raw chunk text
                // or try to extract the text part if the structure is simple.
                outputArea.textContent += chunk;
            }

        } catch (error) {
            outputArea.textContent = `Request Failed: ${error.message}`;
        } finally {
            submitBtn.disabled = false;
        }
    });
})();
