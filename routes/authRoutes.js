import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import  db from '../src/db.js'
import path from "path";

const router=express.Router()

router.post('/register',(req,res)=>{
   const {username, password}=req.body

    const hashedPSW=bcrypt.hashSync(password, 10)
    try{
      const insertUser=db.prepare(`INSERT INTO user (username, password) VALUES (?, ?)`)
      const result=insertUser.run(username, hashedPSW);

      //add a default todo for a user

        const defaultTodo=`Hello ${username}! Add your first todo!`

        const insertTodo=db.prepare(`INSERT INTO todos (user_id, task) VALUES (?, ?)`)

        insertTodo.run(result.lastInsertRowid,defaultTodo)

        //create a token for the user

        const token=jwt.sign({id:result.lastInsertRowid}, process.env.JWT_SECRET, {expiresIn: '24h'})

         return res.status(201).json({token})

    }catch (err){
       console.log(err, 'log')
       return  res.sendStatus(503)
    }
})

router.post('/login',(req,res)=>{
    const { username, password } = req.body
      try{
            const getUser=db.prepare(`SELECT * FROM user WHERE username=?`)
            const user=getUser.get(username)
           if(!user){
               return res.status(404).send({message:'User not found'})
           }else {
               const passwordValid=bcrypt.compareSync(password, user.password)
               if(!passwordValid){
                   return res.status(401).send({message:"Invalid password"})
               }
               const token=jwt.sign({id:user.id}, process.env.JWT_SECRET, {expiresIn:'24h'})
               return res.status(200).json({token})
           }
      }catch (err){
          console.log(err, 'log')
          return res.sendStatus(503)
      }
})

export default router