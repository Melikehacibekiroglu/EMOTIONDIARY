/**
 * JSON dosyasından özellik verilerini çeker.
 * @returns {Promise<Array>} Özellik listesi
 */
export async function loadFeatures() {
    try {
        const response = await fetch('./assets/data/features.json');
        if (!response.ok) {
            throw new Error(`HTTP hatası! Durum: ${response.status}`);
        }
        const data = await response.json();
        return data;
    } catch (error) {
        console.error("Özellikler yüklenirken hata oluştu:", error);
        return [];
    }
}
