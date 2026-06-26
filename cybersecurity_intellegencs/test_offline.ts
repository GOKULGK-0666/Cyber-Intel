import { getOfflinePrediction } from "./offlineLogic";

const testCases = [
  "I found an apache web server. what should I do?",
  "how can I brute force an ftp server on port 21?",
  "we are inside a docker container. what's next?",
  "I need to crack an NTLM hash with hashcat",
  "found an S3 bucket, what's the awscli command to check it?",
  "i have an active directory domain, how to run bloodhound?",
  "found an rdp server, looking for bluekeep",
  "SQL injection found in a database parameter, what command?",
  "how do I do dns zone transfer?",
  "we have local access, looking for SUID binaries for privesc."
];

testCases.forEach((input, index) => {
  const result = getOfflinePrediction(input);
  console.log(`\nCase ${index + 1}:`);
  console.log(`Input: "${input}"`);
  console.log(`Command: ${result.command}`);
});
