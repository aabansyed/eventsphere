import mongoose from 'mongoose';

// 2 floors x 8 booths: Floor 1 -> A1..A8, Floor 2 -> B1..B8
const boothSchema = new mongoose.Schema(
  {
    boothId: { type: String, required: true, unique: true, trim: true }, // "A1" .. "B8"
    floor: { type: String, enum: ['Floor 1', 'Floor 2'], required: true },
    status: { type: String, enum: ['Available', 'Reserved', 'Booked'], default: 'Available' },
    exhibitorName: { type: String, default: null },
  },
  { timestamps: true }
);

export default mongoose.model('Booth', boothSchema);