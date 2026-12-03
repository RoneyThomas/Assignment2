import express from 'express'
import qualificationCtrl from '../controllers/qualification.controller.js'
import authCtrl from '../controllers/auth.controller.js'

const router = express.Router()

// Everyone can view qualifications; only the admin can create, update and delete them
router.route('/api/qualifications')
  .get(qualificationCtrl.list)
  .post(authCtrl.requireSignin, authCtrl.isAdmin, qualificationCtrl.create)
  .delete(authCtrl.requireSignin, authCtrl.isAdmin, qualificationCtrl.removeAll)

// Look the record up only after the sign-in check, so visitors without a token get 401
// rather than learning whether an id exists
const byId = (req, res, next) => qualificationCtrl.qualificationByID(req, res, next, req.params.qualificationId)

router.route('/api/qualifications/:qualificationId')
  .get(byId, qualificationCtrl.read)
  .put(authCtrl.requireSignin, authCtrl.isAdmin, byId, qualificationCtrl.update)
  .delete(authCtrl.requireSignin, authCtrl.isAdmin, byId, qualificationCtrl.remove)

export default router
