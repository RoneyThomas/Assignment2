import express from 'express'
import contactCtrl from '../controllers/contact.controller.js'
import authCtrl from '../controllers/auth.controller.js'

const router = express.Router()

// Anyone can submit the contact form; messages contain visitors' personal
// details, so only the admin can view or manage them
router.route('/api/contacts')
  .get(authCtrl.requireSignin, authCtrl.isAdmin, contactCtrl.list)
  .post(contactCtrl.create)
  .delete(authCtrl.requireSignin, authCtrl.isAdmin, contactCtrl.removeAll)

// Look the record up only after the sign-in check, so visitors without a token get 401
// rather than learning whether an id exists
const byId = (req, res, next) => contactCtrl.contactByID(req, res, next, req.params.contactId)

router.route('/api/contacts/:contactId')
  .get(authCtrl.requireSignin, authCtrl.isAdmin, byId, contactCtrl.read)
  .put(authCtrl.requireSignin, authCtrl.isAdmin, byId, contactCtrl.update)
  .delete(authCtrl.requireSignin, authCtrl.isAdmin, byId, contactCtrl.remove)

export default router
