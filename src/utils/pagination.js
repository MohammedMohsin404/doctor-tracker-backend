exports.parsePagination=q=>{const page=Math.max(1,parseInt(q.page)||1),limit=Math.min(50,Math.max(1,parseInt(q.limit)||10));return{page,limit,skip:(page-1)*limit}};
exports.dateFilter=q=>{const f={};if(q.from||q.to){f.createdAt={};if(q.from)f.createdAt.$gte=new Date(q.from);if(q.to){const d=new Date(q.to);d.setHours(23,59,59,999);f.createdAt.$lte=d}}return f};
exports.esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
