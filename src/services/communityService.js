import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  where,
  increment,
  arrayUnion,
  arrayRemove,
  serverTimestamp,
  limit
} from 'firebase/firestore';
import { db } from '../api/firebase';

const POSTS_COLLECTION = 'posts';
const COMMENTS_COLLECTION = 'comments';
const USERS_COLLECTION = 'users';

// Posts
export async function createPost(postData) {
  try {
    const docRef = await addDoc(collection(db, POSTS_COLLECTION), {
      ...postData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      likes: 0,
      likedBy: [],
      commentsCount: 0
    });
    return docRef.id;
  } catch (error) {
    console.error('Error creating post:', error);
    throw error;
  }
}

export function subscribeToPosts(callback, filter = 'all') {
  let q;

  if (filter === 'trending') {
    q = query(
      collection(db, POSTS_COLLECTION),
      orderBy('likes', 'desc'),
      orderBy('createdAt', 'desc') // Secondary sort
    );
  } else {
    // Default 'all'
    q = query(
      collection(db, POSTS_COLLECTION),
      orderBy('createdAt', 'desc')
    );
  }

  return onSnapshot(q, (querySnapshot) => {
    const posts = [];
    querySnapshot.forEach((doc) => {
      posts.push({ id: doc.id, ...doc.data() });
    });
    callback(posts);
  });
}

export async function likePost(postId, userId) {
  const postRef = doc(db, POSTS_COLLECTION, postId);

  try {
    await updateDoc(postRef, {
      likes: increment(1),
      likedBy: arrayUnion(userId)
    });
  } catch (error) {
    console.error('Error liking post:', error);
    throw error;
  }
}

export async function unlikePost(postId, userId) {
  const postRef = doc(db, POSTS_COLLECTION, postId);

  try {
    await updateDoc(postRef, {
      likes: increment(-1),
      likedBy: arrayRemove(userId)
    });
  } catch (error) {
    console.error('Error unliking post:', error);
    throw error;
  }
}

// Comments
export async function addComment(postId, commentData) {
  try {
    const commentRef = await addDoc(collection(db, COMMENTS_COLLECTION), {
      ...commentData,
      postId,
      createdAt: serverTimestamp()
    });

    // Update post's comment count
    const postRef = doc(db, POSTS_COLLECTION, postId);
    await updateDoc(postRef, {
      commentsCount: increment(1)
    });

    return commentRef.id;
  } catch (error) {
    console.error('Error adding comment:', error);
    throw error;
  }
}

export function subscribeToComments(postId, callback) {
  const q = query(
    collection(db, COMMENTS_COLLECTION),
    where('postId', '==', postId),
    orderBy('createdAt', 'asc')
  );

  return onSnapshot(q, (querySnapshot) => {
    const comments = [];
    querySnapshot.forEach((doc) => {
      comments.push({ id: doc.id, ...doc.data() });
    });
    callback(comments);
  });
}

// Image Upload
// Image Upload
import { compressImage } from '../utils/imageUtils';

export async function uploadImage(file, userId) {
  try {
    // Compress image and return Base64 string
    const base64Image = await compressImage(file);
    return base64Image;
  } catch (error) {
    console.error('Error uploading image:', error);
    throw error;
  }
}

// Users
export async function getFeaturedUsers(limitCount = 5) {
  try {
    const q = query(
      collection(db, USERS_COLLECTION),
      limit(limitCount)
    );
    const querySnapshot = await getDocs(q);
    const users = [];
    querySnapshot.forEach((doc) => {
      users.push({ id: doc.id, ...doc.data() });
    });
    return users;
  } catch (error) {
    console.error('Error fetching featured users:', error);
    return [];
  }
}

export async function getUserProfile(userId) {
  try {
    const userDoc = await getDoc(doc(db, USERS_COLLECTION, userId));
    if (userDoc.exists()) {
      return { id: userDoc.id, ...userDoc.data() };
    }
    return null;
  } catch (error) {
    console.error('Error getting user profile:', error);
    throw error;
  }
}

export async function updateUserProfile(userId, updates) {
  try {
    const userRef = doc(db, USERS_COLLECTION, userId);
    await updateDoc(userRef, {
      ...updates,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    console.error('Error updating user profile:', error);
    throw error;
  }
}