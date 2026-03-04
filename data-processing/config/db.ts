import mongoose from "mongoose"
mongoose.connect('mongodb://localhost/chess-players')

export const db = mongoose;