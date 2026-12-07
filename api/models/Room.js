import mongoose from 'mongoose';
const { Schema } = mongoose;

const RoomSchema = new Schema({
    title: {
        type: String,
        required: true,
        unique: true,
    },
    price: {
        type: Number,
        required: true,
    },
    maxPeople: {
        type: Number,
        required: true,
    },
    desc: {
        type: String,
        default: "",
    },
    roomNumbers: [{ number: Number, unavailableDates:
         { type: [Date] } }],
}, { timestamps: true }
);

// [
//     { number: 101, unavailableDates: [new Date("2022-05-01"), new Date("2022-05-02")] },
//     { number: 102, unavailableDates: [new Date("2022-05-01"), new Date("2022-05-02")] },
//     { number: 103, unavailableDates: [] },
//     { number: 104, unavailableDates: [] },
//     { number: 105, unavailableDates: [] }
// ]

export default mongoose.model("Room", RoomSchema);
