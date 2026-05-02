import User from '../models/User.js';

// @desc    Send a friend request to a user by their unique userId
// @route   POST /api/users/send-request
// @access  Private
const sendRequest = async (req, res) => {
  try {
    const { targetUserId } = req.body;
    const currentUserId = req.user._id;

    if (!targetUserId) {
      return res.status(400).json({ message: 'Target User ID is required' });
    }

    const targetUser = await User.findOne({ userId: targetUserId });

    if (!targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (targetUser._id.toString() === currentUserId.toString()) {
      return res.status(400).json({ message: 'You cannot add yourself' });
    }

    // Check if they are already contacts
    if (targetUser.contacts.includes(currentUserId)) {
      return res.status(400).json({ message: 'User is already in your contacts' });
    }

    // Check if a request has already been sent or received
    if (targetUser.receivedRequests.includes(currentUserId) || targetUser.sentRequests.includes(currentUserId)) {
      return res.status(400).json({ message: 'Friend request already pending' });
    }

    // Add to current user's sent requests
    await User.findByIdAndUpdate(currentUserId, {
      $push: { sentRequests: targetUser._id }
    });

    // Add to target user's received requests
    await User.findByIdAndUpdate(targetUser._id, {
      $push: { receivedRequests: currentUserId }
    });

    res.status(200).json({ message: 'Friend request sent successfully' });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Accept a friend request
// @route   POST /api/users/accept-request
// @access  Private
const acceptRequest = async (req, res) => {
  try {
    const { requesterId } = req.body;
    const currentUserId = req.user._id;

    if (!requesterId) {
      return res.status(400).json({ message: 'Requester ID is required' });
    }

    const currentUser = await User.findById(currentUserId);

    // Check if the request actually exists
    if (!currentUser.receivedRequests.includes(requesterId)) {
      return res.status(404).json({ message: 'Friend request not found' });
    }

    // Remove from received/sent requests and add to contacts for both users
    await User.findByIdAndUpdate(currentUserId, {
      $pull: { receivedRequests: requesterId },
      $push: { contacts: requesterId }
    });

    await User.findByIdAndUpdate(requesterId, {
      $pull: { sentRequests: currentUserId },
      $push: { contacts: currentUserId }
    });

    res.status(200).json({ message: 'Friend request accepted' });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's contacts and pending requests
// @route   GET /api/users/contacts
// @access  Private
const getContactsAndRequests = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('contacts', 'userId name email')
      .populate('sentRequests', 'userId name email')
      .populate('receivedRequests', 'userId name email');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json({
      contacts: user.contacts,
      sentRequests: user.sentRequests,
      receivedRequests: user.receivedRequests
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export { sendRequest, acceptRequest, getContactsAndRequests };
