import { Router } from "express";
import { getOnlineData, syncDeleteOnline, syncOnline, syncUpdateOnline, updateCode } from "../controller/syncController.js";
const syncRouter = Router()

syncRouter.post("/sync-online/:username",syncOnline)
syncRouter.put("/sync-update-online/:id",syncUpdateOnline)
syncRouter.delete("/sync-delete-online/:id",syncDeleteOnline)
syncRouter.get("/get-online-data/:username",getOnlineData)
syncRouter.put("/update-code/:username",updateCode)

export default syncRouter