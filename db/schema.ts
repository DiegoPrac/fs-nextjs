import { relations } from 'drizzle-orm'
import { pgTable, serial, text, integer, boolean, unique } from 'drizzle-orm/pg-core'

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  username: text('username').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  token: text('token').unique(),
})

export const blogs = pgTable('blogs', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  author: text('author').notNull(),
  url: text('url').notNull(),
  likes: integer('likes').notNull().default(0),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
})

export const readingList = pgTable('reading_list', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  blogId: integer('blog_id').notNull().references(() => blogs.id, { onDelete: 'cascade' }),
  read: boolean('read').notNull().default(false),
}, t => [unique().on(t.userId, t.blogId)])

export const userRelations = relations(users, ({ many }) => ({ blogs: many(blogs) }))
export const blogRelations = relations(blogs, ({ one }) => ({
  user: one(users, { fields: [blogs.userId], references: [users.id] }),
}))
