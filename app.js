const express = require('express')
const app = express()
const {open} = require('sqlite')
const sqlite = require('sqlite3')
const path = require('path')
const dbPath = path.join(__dirname, 'todoApplication.db')
let db = null

app.use(express.json())

const connectDB = async () => {
  try {
    db = await open({
      filename: dbPath,
      driver: sqlite.Database,
    })
    console.log('database connected')
  } catch (e) {
    console.log('Database error')
  }
}

connectDB()

// APIS
app.get('/', (req, res) => {
  res.status(200).send('API WORKING')
})

// API 1
app.get('/todos/', async (req, res) => {
  const {status = '', priority = '', search_q = ''} = req.query
  console.log(status, priority)

  let getQuery

  if (status !== '' && search_q === '' && priority === '') {
    getQuery = `
  SELECT * 
  FROM todo
  WHERE status LIKE ? ;    
  `
    const getData = await db.all(getQuery, status)
    return res.status(200).send(getData)
  } else if (status === '' && search_q === '' && priority !== '') {
    getQuery = `
        SELECT * 
        FROM todo
        WHERE priority LIKE ? ;    
        `
    const getData = await db.all(getQuery, priority)
    return res.status(200).send(getData)
  } else if (status !== '' && search_q === '' && priority !== '') {
    getQuery = `
        SELECT * 
        FROM todo
        WHERE priority LIKE ? AND status LIKE ?  ;    
        `
    const getData = await db.all(getQuery, priority, status)
    return res.status(200).send(getData)
  } else if (status === '' && search_q !== '' && priority === '') {
    getQuery = `
        SELECT * 
        FROM todo
        WHERE todo LIKE "%${search_q}%"  ;    
        `
    const getData = await db.all(getQuery)
    return res.status(200).send(getData)
  }
})

// API 3
app.post('/todos/', async (req, res) => {
  const {id, todo, priority, status} = req.body
  const setQuery = `
  INSERT INTO todo(id ,todo , priority , status  )
  VALUES (? , ? , ? , ?);
  `
  await db.run(setQuery, id, todo, priority, status)
  res.status(200).send('Todo Successfully Added')
})

app.get('/todos/:todoId/', async (req, res) => {
  const {todoId} = req.params
  const getQuery = `
  SELECT * 
  FROM todo 
  WHERE id LIKE ? ;
  `

  const getData = await db.get(getQuery, todoId)
  return res.send(getData)
})

app.put('/todos/:todoId/', async (req, res) => {
  const {todoId} = req.params
  const {status = '', priority = '', todo = ''} = req.body
  if (status !== '' && priority === '' && todo === '') {
    const getQuery = `
    UPDATE todo 
    SET status = ? ;
    `
    await db.run(getQuery, status)
    return res.status(200).send('Status Updated')
  } else if (status === '' && priority !== '' && todo === '') {
    const getQuery = `
    UPDATE todo 
    SET priority = ? ;
    `
    await db.run(getQuery, priority)
    return res.status(200).send('Priority Updated')
  } else if (status === '' && priority === '' && todo !== '') {
    const getQuery = `
    UPDATE todo 
    SET todo = ? ;
    `
    await db.run(getQuery, todo)
    return res.status(200).send('Todo Updated')
  }
})

app.delete('/todos/:todoId', async (req, res) => {
  const {todoId} = req.params

  const deleteQuery = `
  DELETE FROM todo WHERE id LIKE ? ; 
  `
  await db.run(deleteQuery, todoId)
  return res.status(200).send('Todo Deleted')
})

/*/















/*/

app.listen(3000, () => {
  console.log('server working on PORT 3000')
})

module.exports = app
