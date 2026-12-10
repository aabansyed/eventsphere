import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: { type: String, required: true },
    date: { type: String, required: true },
    location: { type: String, required: true },
    attendees: { type: String, default: '1.2K+' },
    status: { type: String, enum: ['Upcoming', 'Live', 'Featured'], default: 'Upcoming' },
    description: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.model('Event', eventSchema);
