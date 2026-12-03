"""
toolkit.py: helper functions shared by the textbook's notebooks.

These match the helpers students use in the course's labs and homework
(Lab 03, HW 01, HW 02, HW 03, Lab 07), with the same names, arguments and
output format:
  - encrypting returns uppercase ciphertext in blocks of 5 letters
  - decrypting returns lowercase plaintext with no spaces
  - LETTERS is an optional argument, so the same function works for any alphabet

Use them in a notebook with, for example:
    import sys
    sys.path.insert(0, '../../')
    from toolkit import text_clean, caesar
"""

LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

# English letter frequencies, A to Z (Wikipedia's rounded values, as used in HW 01)
ENGLISH_FREQUENCIES = [0.082, 0.015, 0.028, 0.043, 0.127, 0.022, 0.02, 0.061, 0.07,
                       0.0015, 0.0077, 0.04, 0.024, 0.067, 0.075, 0.019, 0.00095, 0.06,
                       0.063, 0.091, 0.028, 0.0098, 0.024, 0.0015, 0.02, 0.00074]


# ---------------------------------------------------------------- text formatting
def text_clean(text, LETTERS=LETTERS, match_case=False):
    """Return text with every character not in LETTERS removed (uppercased unless match_case)."""
    if not match_case:
        text = text.upper()
    clean_text = ''
    for char in text:
        if char in LETTERS:
            clean_text += char
    return clean_text


def text_block(text, n=5):
    """Return text split into blocks of n characters separated by spaces."""
    pieces = []
    count = 0                      # letters (non-space characters) placed so far
    for character in text:
        if count % n == 0 and pieces:
            pieces.append(' ')
        pieces.append(character)
        if character != ' ':
            count += 1
    return ''.join(pieces)


# ---------------------------------------------------------------- number theory
def gcd(a, b):
    """Greatest common divisor of a and b (Euclidean algorithm)."""
    while b:
        a, b = b, a % b
    return abs(a)


def egcd(a, b):
    """
    Extended Euclidean Algorithm. Returns (g, x, y) with g = gcd(a, b) and
    a*x + b*y = g.
    """
    if a == 0:
        return (b, 0, 1)
    g, y, x = egcd(b % a, a)
    return (g, x - (b // a) * y, y)


def mod_inverse(e, n):
    """The multiplicative inverse of e mod n, or False if it doesn't exist."""
    g, x, _ = egcd(e % n, n)    # reduce first so negative e (like a negative determinant) works
    if g != 1:
        return False
    return x % n


def eea(k, m):
    """The multiplicative inverse of k mod m; raises ValueError if it doesn't exist."""
    inverse = mod_inverse(k, m)
    if inverse is False:
        raise ValueError(f"Modular inverse does not exist for k = {k} and m = {m} (gcd = {gcd(k, m)}).")
    return inverse


def phi(n):
    """Euler's totient: how many integers from 1 to n share no factor with n."""
    count = 0
    for i in range(1, n + 1):
        if gcd(i, n) == 1:
            count += 1
    return count


# ---------------------------------------------------------------- monoalphabetic ciphers
def caesar(text, key, decrypt=False, LETTERS=LETTERS):
    """Caesar (additive) cipher with shift key."""
    cleaned_text = text_clean(text, LETTERS)
    final_text = ''
    for char in cleaned_text:
        number = LETTERS.find(char)
        if decrypt:
            final_text += LETTERS[(number - key) % len(LETTERS)]
        else:
            final_text += LETTERS[(number + key) % len(LETTERS)]
    if decrypt:
        return final_text.lower()
    return text_block(final_text)


def affine(text, m_key, a_key, decrypt=False, LETTERS=LETTERS):
    """Affine cipher C = m_key * P + a_key (mod len(LETTERS))."""
    cleaned_text = text_clean(text, LETTERS)
    final_text = ''
    if decrypt:
        m_key_inverse = eea(m_key, len(LETTERS))
    for char in cleaned_text:
        number = LETTERS.find(char)
        if decrypt:
            final_text += LETTERS[(m_key_inverse * (number - a_key)) % len(LETTERS)]
        else:
            final_text += LETTERS[(m_key * number + a_key) % len(LETTERS)]
    if decrypt:
        return final_text.lower()
    return text_block(final_text)


# ---------------------------------------------------------------- polyalphabetic ciphers
def vigenere(text, keyword, decrypt=False, LETTERS=LETTERS):
    """Vigenere cipher: shift each letter by the matching letter of the repeated keyword."""
    cleaned_text = text_clean(text, LETTERS)
    keyword = text_clean(keyword, LETTERS)
    final_text = ''
    for i in range(len(cleaned_text)):
        number = LETTERS.find(cleaned_text[i])
        shift = LETTERS.find(keyword[i % len(keyword)])
        if decrypt:
            final_text += LETTERS[(number - shift) % len(LETTERS)]
        else:
            final_text += LETTERS[(number + shift) % len(LETTERS)]
    if decrypt:
        return final_text.lower()
    return text_block(final_text)


def autokey(text, keyword, decrypt=False, LETTERS=LETTERS):
    """Autokey cipher: the keyword (primer) followed by the plaintext forms the keystream."""
    cleaned_text = text_clean(text, LETTERS)
    keystream = text_clean(keyword, LETTERS)
    if not decrypt:
        keystream += cleaned_text
    final_text = ''
    for i in range(len(cleaned_text)):
        number = LETTERS.find(cleaned_text[i])
        shift = LETTERS.find(keystream[i])
        if decrypt:
            letter = LETTERS[(number - shift) % len(LETTERS)]
            keystream += letter
        else:
            letter = LETTERS[(number + shift) % len(LETTERS)]
        final_text += letter
    if decrypt:
        return final_text.lower()
    return text_block(final_text)


def otp_keygen(message_length, seed_value, LETTERS=LETTERS):
    """A pseudorandom one-time pad keystream of message_length letters (seeded, so repeatable)."""
    import random
    random.seed(seed_value)
    keystream = ''
    for _ in range(message_length):
        keystream += LETTERS[random.randint(0, len(LETTERS) - 1)]
    return keystream


def otp_vigenere(message, seed_value, decrypt=False, LETTERS=LETTERS):
    """Vigenere encryption with a one-time pad keystream from otp_keygen."""
    cleaned_text = text_clean(message, LETTERS)
    keystream = otp_keygen(len(cleaned_text), seed_value, LETTERS)
    return vigenere(cleaned_text, keystream, decrypt, LETTERS)


# ---------------------------------------------------------------- statistics
def letter_count(text, LETTERS=LETTERS):
    """A list of how many times each letter of LETTERS appears in text."""
    cleaned_text = text_clean(text, LETTERS)
    return [cleaned_text.count(char) for char in LETTERS]


def letter_frequency(text, LETTERS=LETTERS):
    """A list of the proportion of text made up by each letter of LETTERS."""
    cleaned_text = text_clean(text, LETTERS)
    if len(cleaned_text) == 0:
        return [0 for _ in LETTERS]
    return [cleaned_text.count(char) / len(cleaned_text) for char in LETTERS]


def chi_squared(text, LETTERS=LETTERS):
    """Chi-squared score of text against English letter frequencies (lower = more like English)."""
    cleaned_text = text_clean(text, LETTERS)
    total = 0
    for char in LETTERS:
        actual = cleaned_text.count(char)
        expected = ENGLISH_FREQUENCIES[LETTERS.find(char)] * len(cleaned_text)
        total += (expected - actual) ** 2 / expected
    return total


def ioc(text, LETTERS=LETTERS):
    """Index of coincidence: the sum of n(n - 1) over N(N - 1)."""
    cleaned_text = text_clean(text, LETTERS)
    N = len(cleaned_text)
    if N < 2:
        return 0
    total = 0
    for char in LETTERS:
        n = cleaned_text.count(char)
        total += n * (n - 1)
    return total / (N * (N - 1))


def text_splitter(text, key_length, LETTERS=LETTERS):
    """Split text into key_length groups: group i holds every key_length-th letter starting at i."""
    cleaned_text = text_clean(text, LETTERS)
    return [cleaned_text[i::key_length] for i in range(key_length)]


# ---------------------------------------------------------------- binary and stream ciphers
def char_to_binary(char):
    """The 8-bit ASCII binary string for one character, e.g. 'A' -> '01000001'."""
    return f"{ord(char):08b}"


def text_to_binary(text):
    """The 8-bit ASCII binary string for a whole message."""
    return ''.join(char_to_binary(char) for char in text)


def binary_to_text(binary):
    """Turn a string of 8-bit ASCII codes back into text."""
    return ''.join(chr(int(binary[i:i + 8], 2)) for i in range(0, len(binary), 8))


def text_to_integer(message):
    """The message's 8-bit ASCII codes joined into one integer (Lab 07)."""
    return int(text_to_binary(message), 2)


def integer_to_text(number):
    """Undo text_to_integer."""
    bits = format(number, 'b')
    bits = bits.zfill(-(-len(bits) // 8) * 8)
    return binary_to_text(bits)


def xor(binary1, binary2):
    """XOR two equal-length strings of 0's and 1's."""
    return ''.join('0' if a == b else '1' for a, b in zip(binary1, binary2))


def get_bit(value, bit_index):
    return (value >> bit_index) & 1


def set_bit(value, bit_index):
    return value | (1 << bit_index)


def clear_bit(value, bit_index):
    return value & ~(1 << bit_index)


def toggle_bit(value, bit_index):
    return value ^ (1 << bit_index)


def lfsr(seed, taps, n, num_bits):
    """
    An n-bit LFSR, using the course's convention: bits b(n-1) ... b0 from left to
    right, b0 is the output bit, every step shifts right, and the XOR of the tapped
    bits enters on the left as the new b(n-1). Returns the first num_bits output
    bits as an integer (the first output bit is the most significant).
    """
    state = seed
    output = 0
    for _ in range(num_bits):
        output = (output << 1) | get_bit(state, 0)
        new_bit = 0
        for t in taps:
            new_bit ^= get_bit(state, t)
        state = (state >> 1) | (new_bit << (n - 1))
    return output


def lfsr8(seed, num_bits):
    """Lab 07's 8-bit LFSR with taps 4, 3, 2 and 0."""
    return lfsr(seed, [4, 3, 2, 0], 8, num_bits)


# ---------------------------------------------------------------- public key
def kidrsa_keygen(a, b, a_prime, b_prime):
    """KidRSA keys from a, b, a', b': returns [[e, n], [d, n]]."""
    M = a * b - 1
    e = a_prime * M + a
    d = b_prime * M + b
    n = (e * d - 1) // M
    return [[e, n], [d, n]]


def kidrsa(message, key):
    """KidRSA encrypt/decrypt: (message * key) mod n. Returns False if message >= n or shares a factor with n."""
    k, n = key
    if message >= n or gcd(message, n) != 1:
        return False
    return (message * k) % n


def rsa_keygen(p, q, e=65537):
    """RSA keys from primes p and q: returns [[e, n], [d, n]], or False if e is not valid."""
    n = p * q
    totient = (p - 1) * (q - 1)
    d = mod_inverse(e, totient)
    if d is False:
        return False
    return [[e, n], [d, n]]


def rsa(message, key):
    """RSA encrypt/decrypt: message ** key mod n. Returns False if message >= n."""
    k, n = key
    if message >= n:
        return False
    return pow(message, k, n)


# ================================================================ legacy names
# The functions below are the book's original camelCase helpers. Chapters are
# being switched to the course names above; once no notebook uses these, they
# will be deleted. Don't use them in new material.

def textClean( text ):
    LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    text = text.upper()
    cleaned = ''
    for char in text:
        if char in LETTERS:
            cleaned += char          
    return cleaned

def textBlock( text ):
    text = textClean( text )
    blocked = ''
    for i in range(0, len(text), 5):
        blocked += text[i:i+5] + ' '
    return blocked[:-1]

def caesarDecipher(text, key):
    ciphertext = textClean(text)
    LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    plaintext = ''
   
    for char in ciphertext:
        plaintext += LETTERS[  (LETTERS.find(char) - key) % 26 ]
    
    return plaintext.lower()  
  
def affineDecipher(text, akey, mkey):
    ciphertext = textClean(text)
    LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    plaintext = ''
    minverse = -1
    
    for testinverse in range(0,26):
        if (testinverse * mkey) % 26 == 1:
            minverse = testinverse
    
    for char in ciphertext:
        plaintext += LETTERS[ minverse * (LETTERS.find(char) - akey) % 26 ]
    
    return plaintext.lower()  

def affineEncipher(text, akey, mkey):
    plaintext = textClean(text)
    LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    ciphertext = ''
    
    for char in plaintext:
        ciphertext += LETTERS[ (mkey * LETTERS.find(char) + akey) % 26 ]
    
    return textBlock(ciphertext)

def trithemiusEncipher( text, start, direction, step):
    plaintext = textClean( text )
    LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    ciphertext = ''
    keystream = ''

    counter = start
    while len(keystream) != len(plaintext):
        keystream += LETTERS[counter]
        counter = ( counter + (direction * step) ) % 26
    
    for i in range(0, len(plaintext)):
        keyValue = LETTERS.find(keystream[i]) 
        plaintextValue = LETTERS.find(plaintext[i])
        ciphertext += LETTERS[ (plaintextValue + keyValue) % 26 ]
    
    return textBlock(ciphertext)
  
def vigenereEncipher(text, keyword):
    ciphertext = ''
    LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    text = textClean(text)
    keyword = textClean(keyword)

    for i in range(0, len(text)):
        plainnum = LETTERS.find( text[i] )
        keynum = LETTERS.find( keyword[i % len(keyword)] )
        ciphertext += LETTERS[ ( plainnum + keynum) % 26 ]

    return textBlock(ciphertext)
  
def vigenereDecipher(text, keyword):
    plaintext = ''
    LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    text = textClean(text)
    keyword = textClean(keyword)

    for i in range(0, len(text)):
        ciphernum = LETTERS.find( text[i] )
        keynum = LETTERS.find( keyword[i % len(keyword)] )
        plaintext += LETTERS[ ( ciphernum - keynum) % 26 ]

    return plaintext.lower()

def autokeyEncipher(text, keyword):
    ciphertext = ''
    LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    text = textClean(text)
    keystream = textClean(keyword) + text

    for i in range(0, len(text)):
        plainnum = LETTERS.find( text[i] )
        keynum = LETTERS.find( keystream[i] )
        ciphertext += LETTERS[ ( plainnum + keynum) % 26 ]

    return textBlock(ciphertext)
  
def letterFrequency(text):
    text = textClean(text)
    frequencyList = []
    LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    
    for char in LETTERS:
        frequencyList.append( 100 * text.count(char) / len(text))
    
    return frequencyList

def letterCount(text):
    text = textClean( text )
    LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    myList = []
    
    for char in LETTERS:
        myList.append(text.count(char))
        
    return myList

def chiSquaredScore(text):
    text = textClean(text)
    standardDist = [0.082, 0.015, 0.028, 0.043, 0.127, 0.022, 0.02, 0.061, 0.07, 0.0015, 0.0077, 0.04, 0.024, 0.067, 0.075, 0.019, 0.00095, 0.06, 0.063, 0.091, 0.028, 0.0098, 0.024, 0.0015, 0.02, 0.00074]
    theCount = letterCount(text)
    expectedCount = []
    chiScore = 0

    for num in standardDist:
        expectedCount.append(num * len(text))

    for i in range(0,26):
        chiScore += ((theCount[i] - expectedCount[i])**2)/expectedCount[i]

    return chiScore

def textSplitter(text, keylength):
    text = textClean(text)
    listOfText = ['']*keylength
    
    for group in range(0, keylength):
        for index in range(group, len(text), keylength):
            listOfText[group] += text[index]
            
    return listOfText

def IC(text):
    text = textClean(text)
    letterCountList = letterCount(text)
    totalNum = sum(letterCountList)
    
    total = 0
    for element in letterCountList:
      prob = (element/totalNum)*((element-1)/(totalNum-1))
      total += prob
        
    return total

def XOR( binary1, binary2):
    binary1 = binary1.replace(' ','')
    binary2 = binary2.replace(' ','')
    result = format(int(binary1, 2) ^ int(binary2, 2), 'b')
    return result.zfill(max(len(binary1), len(binary2) ))
  
def charToBinary(char):
    if len(char)>1:
        char = char[0]
    if char in 'ABCDEFGHIJKLMNOPQRSTUVWXYZ':
        return '{:06b}'.format( ord(char) - 65 )
    elif char in 'abcdefghijklmnopqrstuvwxyz':
        return '{:06b}'.format( ord(char) - 71 )
    elif char in '0123456789':
        return '{:06b}'.format( ord(char) + 4 )
    elif char == '+':
        return '{:06b}'.format( 62 )
    elif char == '/':
        return '{:06b}'.format( 63 )
    else:
        return ''

def textToBinary(text):
    text = text.replace(' ','')
    binary = ''
    for char in text:
        binary += charToBinary(char)
    
    return binary
        
def binaryToChar(binary):
    binary = binary.replace(' ','')
    if len(binary) < 6:
        binary = binary.zfill(6)
    if len(binary) > 6:
        return ''
    num = int(binary,2)
    if (num >= 0) and (num <= 25):
        return chr(num + 65)
    elif (num >= 26) and (num <= 51):
        return chr(num + 71)
    elif (num >= 52) and (num <= 61):
        return chr(num - 4)
    elif num == 62:
        return '+'
    elif num == 63:
        return '/'
    else:
        return ''

def binaryToText(binary):
    text = ''
    for i in range(0, len(binary), 6):
        text += binaryToChar(binary[i:i+6])
    
    return text

def lfsrStream(register, taps, length):
    stream = ''
    while len(stream) != length:
        stream += register[-1]
        position = abs( taps[0] - len(register))
        newbit = register[ position ]
        for i in range(1, len(taps) ):
            position = abs(taps[i] - len(register))
            newbit = XOR( newbit, register[position] )
        register = newbit + register[:-1]    
    return stream
  
def kidRSAkeys( a, b, ap, bp ):
    M = a * b - 1
    e = ap * M + a
    d = bp * M + b
    n = ( e*d - 1) // M
    return (e, d, n)