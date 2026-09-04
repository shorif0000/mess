const JSONBIN_MASTER_KEY = "$2a$10$swJH5PeGyBUy9m7.QqTEBuMmlljJbNmBc26TuPHKczaJxGsk8ydOi";
const BIN_ID = "6a9aa76af5f4af5e2969991c";

export const fetchCloudData = async () => {
  try {
    const res = await fetch(`https://api.jsonbin.io/v3/b/${BIN_ID}/latest`, {
      method: 'GET',
      headers: {
        'X-Master-Key': JSONBIN_MASTER_KEY
      }
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.record;
  } catch (e) {
    console.error('Failed to fetch from cloud database:', e);
    return null;
  }
};

export const saveCloudData = async (boarders, rooms) => {
  try {
    const res = await fetch(`https://api.jsonbin.io/v3/b/${BIN_ID}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-Master-Key': JSONBIN_MASTER_KEY
      },
      body: JSON.stringify({
        boarders: boarders || [],
        rooms: rooms || [],
        lastUpdated: new Date().toISOString()
      })
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.record;
  } catch (e) {
    console.error('Failed to save to cloud database:', e);
    return null;
  }
};
