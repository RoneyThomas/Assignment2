// Backend tests that don't need a database: run with `npm test` from the project root
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'
import jwt from 'jsonwebtoken'
import app from '../express.js'
import errorHandler from '../helpers/dbErrorHandler.js'

describe('protected routes', () => {
  const writeRoutes = [
    ['post', '/api/projects'],
    ['put', '/api/projects/123'],
    ['delete', '/api/projects'],
    ['post', '/api/qualifications'],
    ['delete', '/api/qualifications/123'],
    ['get', '/api/contacts'],
    ['delete', '/api/contacts'],
    ['get', '/api/users'],
    ['get', '/api/users/123'],
  ]

  for (const [method, url] of writeRoutes) {
    it(`${method.toUpperCase()} ${url} without a token returns 401`, async () => {
      const res = await request(app)[method](url)
      assert.equal(res.status, 401)
      assert.match(res.body.error, /No authorization token/)
    })
  }

  it('rejects a token signed with the wrong secret', async () => {
    const forged = jwt.sign({ _id: 'abc', role: 'admin' }, 'not-the-real-secret')
    const res = await request(app).post('/api/projects').set('Authorization', `Bearer ${forged}`).send({ title: 'x' })
    assert.equal(res.status, 401)
    assert.match(res.body.error, /invalid signature/)
  })

  it('rejects an expired token', async () => {
    const { default: config } = await import('../../config/config.js')
    const expired = jwt.sign({ _id: 'abc', role: 'admin', exp: Math.floor(Date.now() / 1000) - 60 }, config.jwtSecret)
    const res = await request(app).delete('/api/contacts').set('Authorization', `Bearer ${expired}`)
    assert.equal(res.status, 401)
    assert.match(res.body.error, /jwt expired/)
  })
})

describe('other routes', () => {
  it('sign out clears the cookie', async () => {
    const res = await request(app).get('/auth/signout')
    assert.equal(res.status, 200)
    assert.deepEqual(res.body, { message: 'signed out' })
    assert.match(res.headers['set-cookie'][0], /^t=;/)
  })

  it('/demo-video redirects to the YouTube demo', async () => {
    const res = await request(app).get('/demo-video')
    assert.equal(res.status, 302)
    assert.equal(res.headers.location, 'https://youtu.be/F2SvqvDiZy4')
  })
})

describe('dbErrorHandler', () => {
  it('turns a duplicate key error into a readable message', () => {
    assert.equal(errorHandler.getErrorMessage({ code: 11000, keyValue: { email: 'a@b.com' } }), 'Email already exists')
  })

  it('returns the validation message from a Mongoose error', () => {
    const err = { errors: { email: { message: 'Please fill a valid email address' } } }
    assert.equal(errorHandler.getErrorMessage(err), 'Please fill a valid email address')
  })
})
