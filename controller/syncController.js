import db from "../model/db.js";
export const syncOnline = async (req, res) => {
  const { username } = req.params;
  const { entries, events, protectedData, lock } = req.body.unSyncedData;
console.log(entries);

  try {
    // Insert entries
    for (const e of entries) {
      await db.query(
        `INSERT INTO entries (id,username, title, content, date, synced, created_at) 
         VALUES (?,?, ?, ?, ?, 1, ?)`,
        [e.id, username, e.title, e.content, e.date, e.created_at]
      );
    }

    // Insert events
    for (const ev of events) {
      await db.query(
        `INSERT INTO events (id,username, title, content, date, synced, created_at) 
         VALUES (?,?, ?, ?, ?, 1, ?)`,
        [ev.id, username, ev.title, ev.content, ev.date, ev.created_at]
      );
    }

    // Insert protected data
    for (const p of protectedData) {
      await db.query(
        `INSERT INTO protected (id,username, title, content, date, synced, created_at) 
        VALUES (?,?, ?, ?, ?, 1, ?)`,
        [p.id, username, p.title, p.content, p.date, p.created_at]
      );
    }

    // Insert lock data (no synced column)
    for (const l of lock) {
      await db.query(
        `INSERT INTO lock_table (id,username, code, question, answer,synced, created_at) 
         VALUES (?,?, ?, ?, ?, ?,?)`,
        [l.id, username, l.code, l.question, l.answer, 1, l.created_at]
      );
    }

    res.json({ success: true, message: "Data synced successfully" });
  } catch (error) {
    console.error("Error syncing data:", error);
    res.status(500).json({ success: false, message: "Sync failed", error });
  }
};

export const syncUpdateOnline = async (req, res) => {
  const { id } = req.params;
  const { title, content, date, table } = req.body;

  try {
    const sql = `UPDATE ${table} SET title = ?, content = ?, date = ? WHERE id = ?`;
    const [response] = await db.execute(sql, [title, content, date, id]);
    if (response.affectedRows > 0) {
      return res.status(200).json({ message: "data update" });
    }
  } catch (error) {
    console.error("Error syncing data:", error);
    res.status(500).json({ success: false, message: "Sync failed", error });
  }
};

export const syncDeleteOnline = async (req, res) => {
  const{id} = req.params
  const{table} = req.body

  try{
    const sql = `DELETE FROM ${table} WHERE id = ?`
    const[response] = await db.execute(sql,[id])
    if(response.affectedRows>0){
      return res.status(200).json({message:"data deleted"})
    }
  }catch (error) {
    console.error("Error syncing data:", error);
    res.status(500).json({ success: false, message: "Sync failed", error });
  }

}


export const getOnlineData = async (req, res) => {
  const { username } = req.params;
console.log(username);

  try {
    const data = {
      entries: [],
      events: [],
      protected: [],
      lock: []
    };

    const tables = [
      { table: 'entries', key: 'entries' },
      { table: 'events', key: 'events' },
      { table: 'protected', key: 'protected' }, // protected is fine in MySQL if not reserved
      { table: 'lock_table', key: 'lock' }      // adjust if your table name is different
    ];

    for (const t of tables) {
      const sql = `SELECT * FROM ${t.table} WHERE username = ?`;
      const [rows] = await db.execute(sql, [username]);
      data[t.key] = rows; // rows is already an array of objects
    }

    res.json({ success: true, data });

  } catch (error) {
    console.error("Error getting data:", error);
    res.status(500).json({
      success: false,
      message: "Getting data failed",
      error: error.message || error
    });
  }
};

export const updateCode=async(req,res)=>{
  const{username} = req.params
  const{code,question,answer} = req.body
    
    const sql = `UPDATE lock_table SET code=?,question=?,answer=? WHERE username = ?`
    try{
        const[response] = await db.execute(sql,[code,question,answer,username])
        if(response.affectedRows>0){
          return res.status(200).json({message:"Code updated online"})
        }
        return res.status(404).json({message:"cannote update code online"})
    }catch (error) {
    console.error("Error updating code:", error);
    res.status(500).json({
      success: false,
      message: "error updating code",
      error: error.message || error
    });
  }
    
}
export const syncDeleteOffline = async (req, res) => {
  
  try {
    const data = req.body;
    let deletedCount = 0;
    let notFound = [];

    for (const item of data) {
      const { table_name, note_id } = item;
      const query = `DELETE FROM \`${table_name}\` WHERE id = ?`;
      const [result] = await db.execute(query, [note_id]);

      if (result.affectedRows > 0) {
        deletedCount++;
      } else {
        notFound.push({ table_name, note_id });
      }
    }

    res.json({
      success: true,
      message: `${deletedCount} record(s) deleted`,
      notFound
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: 'Database error' });
  }
};


