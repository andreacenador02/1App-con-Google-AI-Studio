
/**
 * Sends the user's email and the generated image as a file attachment to a webhook.
 * @param email The recipient's email address.
 * @param base64Image The base64-encoded image data.
 * @param mimeType The MIME type of the generated image (e.g., 'image/png').
 * @returns A promise that resolves on success or rejects on failure.
 */
export const sendEmailWithAttachment = async (
    email: string,
    base64Image: string,
    mimeType: string
): Promise<{ success: boolean }> => {
    const webhookUrl = 'https://andreace.app.n8n.cloud/webhook-test/email-web-app';
    console.log(`Sending email and image as attachment to webhook: ${webhookUrl}`);

    try {
        // Determine filename and extension from the MIME type
        const extension = mimeType.split('/')[1] || 'png'; // e.g., 'jpeg' or 'png'
        const filename = `thumbnail.${extension}`;
        
        // Convert base64 string to a Blob so it can be sent as a file.
        const byteCharacters = atob(base64Image);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const imageBlob = new Blob([byteArray], { type: mimeType });

        // Use FormData to send a multipart/form-data request, which is standard for file uploads.
        const formData = new FormData();
        formData.append('email', email);
        formData.append('file', imageBlob, filename); // The third argument is the filename.

        const response = await fetch(webhookUrl, {
            method: 'POST',
            // When using FormData with fetch, the browser automatically sets the
            // 'Content-Type' header to 'multipart/form-data' with the correct boundary.
            // Manually setting it would cause an error.
            body: formData,
        });

        if (!response.ok) {
            // response.ok is true if the status code is 200-299
            const errorBody = await response.text();
            throw new Error(`Webhook failed with status ${response.status}: ${errorBody}`);
        }

        console.log("Webhook call successful.");
        return { success: true };
    } catch (error) {
        console.error("Failed to send data to webhook:", error);
        throw new Error("Could not connect to the server. Please try again.");
    }
};
