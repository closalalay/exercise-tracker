import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import './App.css'

// Gives a date like 2026-12-27. 0 is today, 1 is yesterday.
function getDate(daysAgo) {
  const date = new Date()
  date.setDate(date.getDate() - daysAgo)
  return date.toLocaleDateString('en-CA')
}

export default function App() {
  const [session, setSession] = useState(null)

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, newSession) => {
      setSession(newSession)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  if (session) {
    return <Tracker />
  }
  return <Login />
}

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  async function logIn(e) {
    e.preventDefault() // stops the page from reloading
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setMessage(error.message)
  }

  async function signUp() {
    const { error } = await supabase.auth.signUp({ email, password })
    if (error) setMessage(error.message)
  }

  return (
    <form className="card" onSubmit={logIn}>
      <h1>Exercise Tracker</h1>
      <p>List your exercises and check them off every day.</p>

      <label>Email</label>
      <input type="email" value={email} required
        onChange={(e) => setEmail(e.target.value)} />

      <label>Password (at least 6 characters)</label>
      <input type="password" value={password} required
        onChange={(e) => setPassword(e.target.value)} />

      <button type="submit">Log in</button>
      <button type="button" onClick={signUp}>Create account</button>
      <p>{message}</p>
    </form>
  )
}

function Tracker() {
  // Data from the database
  const [exercises, setExercises] = useState([])
  const [completions, setCompletions] = useState([])

  // What is typed in the form
  const [name, setName] = useState('')
  const [sets, setSets] = useState('')
  const [reps, setReps] = useState('')
  const [unit, setUnit] = useState('reps')
  const [editId, setEditId] = useState(null) // null means we are adding

  const [message, setMessage] = useState('')
  const [today, setToday] = useState(getDate(0))

  // Every minute, check if it's a new day
  useEffect(() => {
    const timer = setInterval(() => setToday(getDate(0)), 60000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    loadData()
  }, [today])

  // READ
  async function loadData() {
    const list = await supabase.from('exercises').select('*').order('id')
    const done = await supabase.from('completions').select('*')
      .order('done_on', { ascending: false })

    if (list.error) return setMessage(list.error.message)
    if (done.error) return setMessage(done.error.message)

    setExercises(list.data)
    setCompletions(done.data)
  }

  // Run this after any change
  function afterChange(error) {
    if (error) {
      setMessage(error.message)
    } else {
      setMessage('')
      loadData()
    }
  }

  function clearForm() {
    setName('')
    setSets('')
    setReps('')
    setUnit('reps')
    setEditId(null)
  }

  // CREATE or UPDATE
  async function saveExercise(e) {
    e.preventDefault()
    const exercise = { name: name, sets: Number(sets), reps: Number(reps), unit: unit }

    let result
    if (editId) {
      result = await supabase.from('exercises').update(exercise).eq('id', editId)
    } else {
      result = await supabase.from('exercises').insert(exercise)
    }

    if (!result.error) clearForm()
    afterChange(result.error)
  }

  function startEdit(exercise) {
    setEditId(exercise.id)
    setName(exercise.name)
    setSets(exercise.sets)
    setReps(exercise.reps)
    setUnit(exercise.unit)
  }

  // DELETE
  async function deleteExercise(id) {
    if (!window.confirm('Delete this exercise and its history?')) return
    const { error } = await supabase.from('exercises').delete().eq('id', id)
    if (!error && id === editId) clearForm()
    afterChange(error)
  }

  // Exercises checked today
  const doneToday = completions
    .filter((row) => row.done_on === today)
    .map((row) => row.exercise_id)

  // Days with at least one check
  const activeDays = completions.map((row) => row.done_on)

  async function toggleDone(id) {
    let result
    if (doneToday.includes(id)) {
      result = await supabase.from('completions').delete()
        .eq('exercise_id', id).eq('done_on', today)
    } else {
      result = await supabase.from('completions')
        .insert({ exercise_id: id, done_on: today })
    }
    afterChange(result.error)
  }

  // Count days in a row
  function getStreak() {
    let daysAgo = 0
    if (!activeDays.includes(getDate(0))) daysAgo = 1 // today isn't over yet

    let streak = 0
    while (activeDays.includes(getDate(daysAgo))) {
      streak = streak + 1
      daysAgo = daysAgo + 1
    }
    return streak
  }

  const doneCount = exercises.filter((x) => doneToday.includes(x.id)).length

  return (
    <div className="card">
      <h1>Exercise Tracker</h1>

      <h2>{editId ? 'Edit exercise' : 'Add an exercise'}</h2>
      <form onSubmit={saveExercise}>
        <label>Exercise name</label>
        <input placeholder="Push-ups" value={name} maxLength={50} required
          onChange={(e) => setName(e.target.value)} />

        <label>How many sets?</label>
        <input type="number" placeholder="3" value={sets} min="1" max="999" required
          onChange={(e) => setSets(e.target.value)} />

        <label>How many per set?</label>
        <input type="number" placeholder="10" value={reps} min="1" max="999" required
          onChange={(e) => setReps(e.target.value)} />
        <select value={unit} onChange={(e) => setUnit(e.target.value)}>
          <option value="reps">reps</option>
          <option value="seconds">seconds</option>
        </select>

        <button type="submit">{editId ? 'Save changes' : 'Add exercise'}</button>
        {editId && <button type="button" onClick={clearForm}>Cancel</button>}
      </form>
      <p>{message}</p>

      <h2>Today: {doneCount} of {exercises.length} done</h2>
      <progress value={doneCount} max={exercises.length || 1} />

      {exercises.length === 0 && <p>No exercises yet. Add your first one above.</p>}

      <ul>
        {exercises.map((exercise) => (
          <li key={exercise.id}>
            <input type="checkbox" checked={doneToday.includes(exercise.id)}
              onChange={() => toggleDone(exercise.id)} />
            <span>
              {exercise.name}: {exercise.sets} sets of {exercise.reps} {exercise.unit}
            </span>
            <button onClick={() => startEdit(exercise)}>Edit</button>
            <button onClick={() => deleteExercise(exercise.id)}>Delete</button>
          </li>
        ))}
      </ul>

      <h2>Streak: {getStreak()} day(s) 🔥</h2>
      <p>Last 7 days</p>
      <div className="week">
        {[6, 5, 4, 3, 2, 1, 0].map((daysAgo) => {
          const date = getDate(daysAgo)
          const dayName = new Date(date + 'T00:00')
            .toLocaleDateString('en-US', { weekday: 'short' })
          return (
            <div key={date}>
              {activeDays.includes(date) ? '✅' : '⬜'}
              <br />
              {dayName}
            </div>
          )
        })}
      </div>

      <button onClick={() => supabase.auth.signOut()}>Log out</button>
    </div>
  )
}