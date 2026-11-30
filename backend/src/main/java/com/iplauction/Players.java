package com.iplauction;
import java.util.*;
/** 2024 franchise associations; all base prices are explicitly simulated, not official. */
public final class Players {
 public static final List<Engine.Player> ALL;
 static {List<Engine.Player> p=new ArrayList<>();
 add(p,"CSK","MS Dhoni|WK|I,Ruturaj Gaikwad|BAT|I,Ravindra Jadeja|AR|I,Shivam Dube|AR|I,Deepak Chahar|BOWL|I,Tushar Deshpande|BOWL|I,Matheesha Pathirana|BOWL|O,Devon Conway|WK|O,Rachin Ravindra|AR|O,Moeen Ali|AR|O");
 add(p,"MI","Rohit Sharma|BAT|I,Jasprit Bumrah|BOWL|I,Suryakumar Yadav|BAT|I,Hardik Pandya|AR|I,Ishan Kishan|WK|I,Tilak Varma|BAT|I,Tim David|BAT|O,Gerald Coetzee|BOWL|O,Piyush Chawla|BOWL|I,Nehal Wadhera|BAT|I");
 add(p,"RCB","Virat Kohli|BAT|I,Faf du Plessis|BAT|O,Glenn Maxwell|AR|O,Cameron Green|AR|O,Mohammed Siraj|BOWL|I,Rajat Patidar|BAT|I,Dinesh Karthik|WK|I,Will Jacks|AR|O,Yash Dayal|BOWL|I,Karn Sharma|BOWL|I");
 add(p,"KKR","Shreyas Iyer|BAT|I,Rinku Singh|BAT|I,Andre Russell|AR|O,Sunil Narine|AR|O,Phil Salt|WK|O,Mitchell Starc|BOWL|O,Varun Chakravarthy|BOWL|I,Harshit Rana|BOWL|I,Venkatesh Iyer|AR|I,Nitish Rana|BAT|I");
 add(p,"RR","Sanju Samson|WK|I,Jos Buttler|WK|O,Yashasvi Jaiswal|BAT|I,Riyan Parag|AR|I,Shimron Hetmyer|BAT|O,Trent Boult|BOWL|O,Yuzvendra Chahal|BOWL|I,Ravichandran Ashwin|AR|I,Sandeep Sharma|BOWL|I,Dhruv Jurel|WK|I");
 add(p,"SRH","Pat Cummins|BOWL|O,Travis Head|BAT|O,Abhishek Sharma|AR|I,Heinrich Klaasen|WK|O,Aiden Markram|BAT|O,Bhuvneshwar Kumar|BOWL|I,T Natarajan|BOWL|I,Rahul Tripathi|BAT|I,Nitish Kumar Reddy|AR|I,Washington Sundar|AR|I");
 add(p,"DC","Rishabh Pant|WK|I,Axar Patel|AR|I,Kuldeep Yadav|BOWL|I,David Warner|BAT|O,Prithvi Shaw|BAT|I,Tristan Stubbs|WK|O,Jake Fraser-McGurk|BAT|O,Khaleel Ahmed|BOWL|I,Mukesh Kumar|BOWL|I,Mitchell Marsh|AR|O");
 add(p,"PBKS","Shikhar Dhawan|BAT|I,Arshdeep Singh|BOWL|I,Sam Curran|AR|O,Liam Livingstone|AR|O,Jitesh Sharma|WK|I,Jonny Bairstow|WK|O,Kagiso Rabada|BOWL|O,Harpreet Brar|AR|I,Shashank Singh|BAT|I,Prabhsimran Singh|WK|I");
 ALL=List.copyOf(p);}
 private static void add(List<Engine.Player> p,String team,String data){int i=0;for(String row:data.split(",")){String[] s=row.split("\\|");p.add(new Engine.Player(s[0],team,i++<4?200:50,s[2].equals("O"),s[1]));}}
}
