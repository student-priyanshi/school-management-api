import db from "../config/db.js";


export const addSchool = (req, res) => {
    const { name, address, latitude, longitude } = req.body;

    if (!name || !address || !latitude || !longitude) {
        return res.status(400).json({ message: "All fields are required" });
    }

    const query = "INSERT INTO schools (name, address, latitude, longitude) VALUES (?, ?, ?, ?)";
    db.query(query, [name, address, latitude, longitude], (err, result) => {
        if (err) return res.status(500).json({ error: err });
        res.status(201).json({ message: "School added successfully", id: result.insertId });
    });
};


export const listSchools = (req, res) => {
    const { latitude, longitude } = req.query;

    if (!latitude || !longitude) {
        return res.status(400).json({ message: "Latitude and longitude are required" });
    }

    const query = "SELECT * FROM schools";
    db.query(query, (err, results) => {
        if (err) return res.status(500).json({ error: err });

        const userLat = parseFloat(latitude);
        const userLon = parseFloat(longitude);

        
        results.forEach((school) => {
            const R = 6371; 
            const dLat = (school.latitude - userLat) * Math.PI / 180;
            const dLon = (school.longitude - userLon) * Math.PI / 180;
            const a = Math.sin(dLat / 2) ** 2 +
                Math.cos(userLat * Math.PI / 180) *
                Math.cos(school.latitude * Math.PI / 180) *
                Math.sin(dLon / 2) ** 2;
            const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
            school.distance = R * c; // Distance in km
        });

        
        results.sort((a, b) => a.distance - b.distance);

        res.status(200).json(results);
    });
};
