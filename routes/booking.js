const express = require('express');
const router = express.Router();
const axios = require('axios');

const apiClient = axios.create({
  baseURL: 'https://booking-com.p.rapidapi.com',
  headers: {
    'X-RapidAPI-Key': process.env.BOOKING_API_KEY,
    'X-RapidAPI-Host': 'booking-com.p.rapidapi.com'
  }
});

router.get('/search', async (req, res) => {
  try {
    const { query, checkIn, checkOut, guests } = req.query;
    if (!query) return res.status(400).json({ error: 'يرجى إدخال اسم المدينة' });

    const locRes = await apiClient.get('/v1/hotels/locations', {
      params: { locale: 'en-gb', name: query }
    });

    if (!locRes.data?.length) {
      return res.status(404).json({ error: 'لم يتم العثور على وجهة' });
    }

    const loc = locRes.data[0];
    const today = new Date();
    const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfter = new Date(today); dayAfter.setDate(dayAfter.getDate() + 2);
    const fmt = (d) => d.toISOString().split('T')[0];

    const searchRes = await apiClient.get('/v1/hotels/search', {
      params: {
        locale: 'en-gb',
        dest_type: loc.dest_type,
        dest_id: loc.dest_id,
        checkin_date: checkIn || fmt(tomorrow),
        checkout_date: checkOut || fmt(dayAfter),
        adults_number: guests || '1',
        room_number: '1',
        filter_by_currency: 'USD',
        order_by: 'popularity',
        units: 'metric',
        page_number: '0'
      }
    });

    res.json({ success: true, location: loc, hotels: searchRes.data });
  } catch (error) {
    console.error('Booking Search Error:', error.response?.data || error.message);
    res.status(500).json({
      error: 'حدث خطأ أثناء البحث عن الفنادق',
      details: error.response?.data?.message || error.message
    });
  }
});

router.get('/hotel/:hotelId', async (req, res) => {
  try {
    const { hotelId } = req.params;
    const { checkIn, checkOut } = req.query;
    const today = new Date();
    const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfter = new Date(today); dayAfter.setDate(dayAfter.getDate() + 2);
    const fmt = (d) => d.toISOString().split('T')[0];

    const detailRes = await apiClient.get('/v2/hotels/details', {
      params: {
        locale: 'en-gb',
        currency: 'USD',
        hotel_id: hotelId,
        checkin_date: checkIn || fmt(tomorrow),
        checkout_date: checkOut || fmt(dayAfter)
      }
    });

    res.json({ success: true, hotel: detailRes.data });
  } catch (error) {
    console.error('Hotel Detail Error:', error.response?.data || error.message);
    res.status(500).json({
      error: 'حدث خطأ أثناء جلب تفاصيل الفندق',
      details: error.response?.data?.message || error.message
    });
  }
});

router.get('/featured', async (req, res) => {
  try {
    const destinations = [
      { name: 'دبي', id: '-1456928', type: 'city' },
      { name: 'إسطنبول', id: '-553173', type: 'city' },
      { name: 'لندن', id: '-2601889', type: 'city' },
      { name: 'باريس', id: '-1457555', type: 'city' }
    ];

    const today = new Date();
    const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfter = new Date(today); dayAfter.setDate(dayAfter.getDate() + 2);
    const fmt = (d) => d.toISOString().split('T')[0];

    const results = [];
    for (const dest of destinations) {
      const searchRes = await apiClient.get('/v1/hotels/search', {
        params: {
          locale: 'en-gb',
          dest_type: dest.type,
          dest_id: dest.id,
          checkin_date: fmt(tomorrow),
          checkout_date: fmt(dayAfter),
          adults_number: '1',
          room_number: '1',
          filter_by_currency: 'USD',
          order_by: 'popularity',
          units: 'metric',
          page_number: '0'
        }
      });
      results.push({
        destination: dest.name,
        hotels: searchRes.data?.result?.slice(0, 3) || []
      });
    }

    res.json({ success: true, destinations: results });
  } catch (error) {
    console.error('Featured Error:', error.response?.data || error.message);
    res.status(500).json({ error: 'حدث خطأ أثناء جلب الوجهات المميزة' });
  }
});

module.exports = router;
