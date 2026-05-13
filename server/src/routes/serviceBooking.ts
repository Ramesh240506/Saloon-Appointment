import { Router } from "express";
import { createBooking, getCourseDetailWithStudents, getMyOfferedCourses, getMySessions } from "../controllers/serviceBooking.controller";
import { protect } from "../middleware/auth.middlewere";

const router=Router();

router.post("/createBooking",protect,createBooking);
router.get("/myofferedcourses",protect,getMyOfferedCourses);
router.get("/mysessions",protect,getMySessions);
router.get("/coursedetail/:id",protect,getCourseDetailWithStudents);
export default router;