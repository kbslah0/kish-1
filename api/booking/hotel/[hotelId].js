const BASE = 'https://booking-com.p.rapidapi.com';
const HEADERS = {
  'X-RapidAPI-Key': process.env.BOOKING_API_KEY || '',
  'X-RapidAPI-Host': 'booking-com.p.rapidapi.com'
};

export default async function handler(req, res) {
  const { hotelId } = req.query;
  const { checkIn, checkOut } = req.query;

  if (!hotelId) {
    return res.status(400).json({ error: 'يرجى إدخال معرف الفندق' });
  }

  try {
    const today = new Date();
    const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfter = new Date(today); dayAfter.setDate(dayAfter.getDate() + 2);
    const fmt = (d) => d.toISOString().split('T')[0];

    const url = `${BASE}/v2/hotels/details?locale=en-gb&currency=USD&hotel_id=${hotelId}&checkin_date=${checkIn || fmt(tomorrow)}&checkout_date=${checkOut || fmt(dayAfter)}`;
    const detailRes = await fetch(url, { headers: HEADERS });
    const detailData = await detailRes.json();

    res.status(200).json({ success: true, hotel: detailData });
  } catch (error) {
    console.error('Hotel Detail Error:', error);
    res.status(500).json({ error: 'حدث خطأ أثناء جلب تفاصيل الفندق', details: error.message });
  }
}
