package com.mohamedragab.numbersfinder;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;

import java.io.File;
import java.io.FileNotFoundException;

/** Exposes the CV downloaded from his own site as a content:// uri so a mail app can attach it. */
public class CvProvider extends ContentProvider {
    static File cvFile(Context c) { return new File(c.getCacheDir(), "cv.pdf"); }

    @Override public boolean onCreate() { return true; }

    @Override public Cursor query(Uri u, String[] p, String s, String[] a, String o) {
        File f = cvFile(getContext());
        MatrixCursor c = new MatrixCursor(new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE});
        c.addRow(new Object[]{"Mohamed-Ragab-CV.pdf", f.exists() ? f.length() : 0});
        return c;
    }

    @Override public String getType(Uri u) { return "application/pdf"; }
    @Override public Uri insert(Uri u, ContentValues v) { return null; }
    @Override public int delete(Uri u, String s, String[] a) { return 0; }
    @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }

    @Override public ParcelFileDescriptor openFile(Uri u, String mode) throws FileNotFoundException {
        return ParcelFileDescriptor.open(cvFile(getContext()), ParcelFileDescriptor.MODE_READ_ONLY);
    }
}
