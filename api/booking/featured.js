const BASE = 'https://booking-com.p.rapidapi.com';
const HEADERS = {
  'X-RapidAPI-Key': process.env.BOOKING_API_KEY || '',
  'X-RapidAPI-Host': 'booking-com.p.rapidapi.com'
};

const DESTINATIONS = [
  { name: 'دبي', id: '-1456928', type: 'city' },
  { name: 'إسطنبول', id: '-553173', type: 'city' },
  { name: 'لندن', id: '-2601889', type: 'city' },
  { name: 'باريس', id: '-1457555', type: 'city' }
];

export default async function handler(req, res) {
  const today = new Date();
  const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);
  const dayAfter = new Date(today); dayAfter.setDate(dayAfter.getDate() + 2);
  const fmt = (d) => d.toISOString().split('T')[0];

  try {
    const results = [];
    for (const dest of DESTINATIONS) {
      const url = `${BASE}/v1/hotels/search?locale=en-gb&dest_type=${dest.type}&dest_id=${dest.id}&checkin_date=${fmt(tomorrow)}&checkout_date=${fmt(dayAfter)}&adults_number=1&room_number=1&filter_by_currency=USD&order_by=popularity&units=metric&page_number=0`;
      const res_ = await fetch(url, { headers: HEADERS });
      const data = await res_.json();
      results.push({ destination: dest.name, hotels: data?.result?.slice(0, 3) || [] });
    }
    res.status(200).json({ success: true, destinations: results });
  } catch (error) {
    console.error('Featured Error:', error);
    res.status(500).json({ error: 'حدث خطأ أثناء جلب الوجهات' });
  }
}
