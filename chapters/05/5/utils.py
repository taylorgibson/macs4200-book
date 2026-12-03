def text_clean(text, LETTERS='ABCDEFGHIJKLMNOPQRSTUVWXYZ', match_case=False):
    """Return text with every character not in LETTERS removed (uppercased unless match_case)."""
    if not match_case:
        text = text.upper()
    cleaned_text = ''
    for character in text:
        if character in LETTERS:
            cleaned_text += character
    return cleaned_text


def text_block(text, n=5):
    """Return text split into blocks of n characters separated by spaces."""
    blocked_text = ''
    for character in text:
        if len(blocked_text.replace(' ', '')) % n == 0 and len(blocked_text) != 0:
            blocked_text += ' '
        blocked_text += character
    return blocked_text


def caesar(text, key, decrypt=False, LETTERS='ABCDEFGHIJKLMNOPQRSTUVWXYZ'):
    """Caesar cipher: ciphertext in uppercase blocks of 5, plaintext in lowercase."""
    cleaned_text = text_clean(text, LETTERS)
    final_text = ''
    for character in cleaned_text:
        number = LETTERS.find(character)
        if decrypt:
            final_text += LETTERS[(number - key) % len(LETTERS)]
        else:
            final_text += LETTERS[(number + key) % len(LETTERS)]
    if decrypt:
        return final_text.lower()
    return text_block(final_text)
