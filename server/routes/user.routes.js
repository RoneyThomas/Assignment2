import express from 'express'
import userCtrl from '../controllers/user.controller.js'
import authCtrl from '../controllers/auth.controller.js'

const router = express.Router()

// Anyone can sign up; only the admin can list or delete all users
router.route('/api/users')
  .get(authCtrl.requireSignin, authCtrl.isAdmin, userCtrl.list)
  .post(userCtrl.create)
  .delete(authCtrl.requireSignin, authCtrl.isAdmin, userCtrl.removeAll)

// A user can read/update/delete their own account; the admin can do it for any account
// Look the record up only after the sign-in check, so visitors without a token get 401
// rather than learning whether an id exists
const byId = (req, res, next) => userCtrl.userByID(req, res, next, req.params.userId)

router.route('/api/users/:userId')
  .get(authCtrl.requireSignin, byId, authCtrl.hasAuthorization, userCtrl.read)
  .put(authCtrl.requireSignin, byId, authCtrl.hasAuthorization, userCtrl.update)
  .delete(authCtrl.requireSignin, byId, authCtrl.hasAuthorization, userCtrl.remove)

export default router
