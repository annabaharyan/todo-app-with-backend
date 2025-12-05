import express from 'express'
import db from '../src/db.js'

const router=express.Router()


//get loggedin users todos
router.get('/',(req,res)=>{
  const getTodos=db.prepare('SELECT * FROM todos WHERE user_id=?')
    const todos=getTodos.all(req.userId)
    return res.json(todos)
})

//create a new todo
router.post('/',(req,res)=>{
    const { task }=req.body
    const insertTodo=db.prepare(`INSERT INTO todos (user_id,task) VALUES (?,?)`)
    const result = insertTodo.run(req.userId, task)
    res.json({id:result.lastInsertRowId, task, completed:0})
})

//update  todo
router.put('/:id',(req,res)=>{
    const { completed } = req.body
    const { id } = req.params
     const updateTodo=db.prepare(`UPDATE todos SET completed=? WHERE id=?`)
    updateTodo.run(completed, id)
   return res.json({
    message:'Todo completed successfully'
})
})

//delete  todo
router.delete('/:id',(req,res)=>{
    const {id}=req.params
    const userId=req.userId
    const deleteTodo=db.prepare(`DELETE FROM todos WHERE id=? AND user_id=?`)
    deleteTodo.run(id, userId)
    return res.json({
        message:'Todo deleted successfully'
    })
})


export default router