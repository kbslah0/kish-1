const BASE = 'https://booking-com.p.rapidapi.com';
const HEADERS = {
  'X-RapidAPI-Key': process.env.BOOKING_API_KEY || '',
  'X-RapidAPI-Host': 'booking-com.p.rapidapi.com'
};

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { query, checkIn, checkOut, guests } = req.query;
  if (!query) {
    return res.status(400).json({ error: 'يرجى إدخال اسم المدينة' });
  }

  try {
    // 1. Search location
    const locUrl = `${BASE}/v1/hotels/locations?locale=en-gb&name=${encodeURIComponent(query)}`;
    const locRes = await fetch(locUrl, { headers: HEADERS });
    const locData = await locRes.json();

    if (!locData?.length) {
      return res.status(404).json({ error: 'لم يتم العثور على وجهة' });
    }

    const loc = locData[0];
    const today = new Date();
    const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfter = new Date(today); dayAfter.setDate(dayAfter.getDate() + 2);
    const fmt = (d) => d.toISOString().split('T')[0];

    // 2. Search hotels
    const searchUrl = `${BASE}/v1/hotels/search?locale=en-gb&dest_type=${loc.dest_type}&dest_id=${loc.dest_id}&checkin_date=${checkIn || fmt(tomorrow)}&checkout_date=${checkOut || fmt(dayAfter)}&adults_number=${guests || '1'}&room_number=1&filter_by_currency=USD&order_by=popularity&units=metric&page_number=0`;
    const searchRes = await fetch(searchUrl, { headers: HEADERS });
    const searchData = await searchRes.json();

    res.status(200).json({ success: true, location: loc, hotels: searchData });
  } catch (error) {
    console.error('Search Error:', error);
    res.status(500).json({ error: 'حدث خطأ أثناء البحث', details: error.message });
  }
}
